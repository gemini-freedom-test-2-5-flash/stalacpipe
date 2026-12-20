(function () {
  const STORAGE_KEY = 'stalacpipe_presets_v1';
  const DEFAULT_PRESETS = [
    {
      id: 'luray-1956-cathedral',
      name: 'Luray 1956 — Cathedral Console',
      created_at: '2026-12-20T13:20:00Z',
      cavern: 'luray',
      listener: { x: 0.50, y: 0.62 },
      mallet: 'rubber',
      decayTime: 3.6,
      reflectivity: 0.84,
      tempo: 96,
      spatialDelay: true,
      showReflections: true,
      viewMode: 'map',
      roll: 'cathedral',
      tunings: {},
      notes: 'Classic 37-stalactite Klann console configuration tuned to Luray Caverns.'
    },
    {
      id: 'dream-lake-nocturne',
      name: 'Dream Lake — Velvet Reflections',
      created_at: '2026-12-20T13:22:00Z',
      cavern: 'dreamlake',
      listener: { x: 0.44, y: 0.55 },
      mallet: 'felt',
      decayTime: 5.1,
      reflectivity: 0.91,
      tempo: 78,
      spatialDelay: true,
      showReflections: true,
      viewMode: 'map',
      roll: 'nocturne',
      tunings: {},
      notes: 'Long mirror-pool acoustic decay with soft felt mallet voicing.'
    }
  ];

  function readStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (_) {}
    writeStore(DEFAULT_PRESETS);
    return DEFAULT_PRESETS.slice();
  }

  function writeStore(items) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (_) {}
  }

  function jsonResp(data, status = 200) {
    return new Response(JSON.stringify(data), {
      status,
      headers: { 'Content-Type': 'application/json; charset=utf-8' }
    });
  }

  function handleLocalApi(path, opts) {
    const method = ((opts && opts.method) || 'GET').toUpperCase();
    if (path === '/api/health' && method === 'GET') {
      return jsonResp({ ok: true, service: 'stalacpipe-static', ts: Date.now() / 1000 });
    }
    if (path === '/api/presets' && method === 'GET') {
      return jsonResp({ presets: readStore() });
    }
    if (path === '/api/presets' && method === 'POST') {
      let body = {};
      try {
        body = JSON.parse((opts && opts.body) || '{}');
      } catch (_) {
        return jsonResp({ error: 'Invalid JSON' }, 400);
      }
      const items = readStore();
      const id = String(body.id || ('preset-' + Math.random().toString(16).slice(2, 10)));
      const item = {
        id,
        name: String(body.name || 'Untitled Cavern').trim().slice(0, 80) || 'Untitled Cavern',
        created_at: new Date().toISOString(),
        cavern: String(body.cavern || 'luray'),
        listener: body.listener || { x: 0.5, y: 0.62 },
        mallet: String(body.mallet || 'rubber'),
        decayTime: Number(body.decayTime ?? 3.6),
        reflectivity: Number(body.reflectivity ?? 0.84),
        tempo: Number(body.tempo ?? 96),
        spatialDelay: Boolean(body.spatialDelay ?? true),
        showReflections: Boolean(body.showReflections ?? true),
        viewMode: String(body.viewMode || 'map'),
        roll: String(body.roll || 'cathedral'),
        tunings: (body.tunings && typeof body.tunings === 'object') ? body.tunings : {},
        notes: String(body.notes || '').slice(0, 240)
      };
      const next = [item, ...items.filter((p) => p.id !== id)].slice(0, 40);
      writeStore(next);
      return jsonResp({ ok: true, preset: item }, 201);
    }
    if (path.startsWith('/api/presets/') && method === 'DELETE') {
      const pid = path.slice('/api/presets/'.length).replace(/^\/+|\/+$/g, '');
      const items = readStore();
      const next = items.filter((p) => p.id !== pid);
      if (next.length === items.length) return jsonResp({ error: 'Not found' }, 404);
      writeStore(next);
      return jsonResp({ ok: true, deleted: pid });
    }
    return jsonResp({ error: 'Not found' }, 404);
  }

  const isStaticHost = /github\.io$/i.test(location.hostname) || location.protocol === 'file:';
  const origFetch = window.fetch.bind(window);
  window.fetch = async function (input, init) {
    const urlStr = typeof input === 'string' ? input : (input && input.url) || '';
    const m = urlStr.match(/(\/api\/.*)$/) || (urlStr.startsWith('./api/') ? [null, urlStr.slice(1)] : null);
    if (!m) return origFetch(input, init);
    const apiPath = m[1].split('?')[0];
    if (isStaticHost) {
      return handleLocalApi(apiPath, init);
    }
    try {
      const resp = await origFetch(input, init);
      if (resp.status === 404 || resp.status === 405 || resp.status === 501) {
        return handleLocalApi(apiPath, init);
      }
      return resp;
    } catch (_) {
      return handleLocalApi(apiPath, init);
    }
  };
})();
