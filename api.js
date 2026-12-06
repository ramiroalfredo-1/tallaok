(function (root) {
  'use strict';

  var API_BASE = 'https://mqoxbwpvyigxhbvbaxgb.supabase.co/functions/v1/tallaok-api';

  function parseError(res, data) {
    if (data && typeof data.error === 'string' && data.error.trim()) {
      return data.error.trim();
    }
    if (res.status === 403) return 'No tienes permiso para realizar esta acción.';
    if (res.status === 404) return 'Campaña no encontrada o enlace vencido.';
    if (res.status === 409) return 'La campaña ya fue cerrada por el taller.';
    if (res.status === 429) return 'Demasiadas solicitudes. Espera un momento e intenta de nuevo.';
    return 'Error del servidor (' + res.status + ').';
  }

  async function request(path, options) {
    var opts = options || {};
    var headers = Object.assign({}, opts.headers || {});
    if (opts.token) {
      headers['X-Tallaok-Token'] = opts.token;
    }

    var res;
    try {
      res = await fetch(API_BASE + path, {
        method: opts.method || 'GET',
        headers: headers,
        body: opts.body
      });
    } catch (_err) {
      throw new Error(
        'No se pudo conectar con el servidor de TallaOK (puede estar reactivándose tras inactividad). Intenta nuevamente en unos segundos.'
      );
    }

    var data = null;
    try {
      data = await res.json();
    } catch (_e) {
      data = null;
    }

    if (!res.ok) {
      var err = new Error(parseError(res, data));
      err.status = res.status;
      throw err;
    }

    return data;
  }

  function createCampaign(payload) {
    return request('/campaigns', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  }

  function getCampaign(token) {
    return request('/campaign', { method: 'GET', token: token });
  }

  function updateCampaign(token, updates) {
    return request('/campaign', {
      method: 'PATCH',
      token: token,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    });
  }

  function createSubmission(token, payload) {
    return request('/submissions', {
      method: 'POST',
      token: token,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  }

  function updateSubmission(token, submissionId, updates) {
    return request('/submissions/' + encodeURIComponent(submissionId), {
      method: 'PATCH',
      token: token,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    });
  }

  function deleteSubmission(token, submissionId) {
    return request('/submissions/' + encodeURIComponent(submissionId), {
      method: 'DELETE',
      token: token
    });
  }

  root.TallaOKApi = {
    API_BASE: API_BASE,
    createCampaign: createCampaign,
    getCampaign: getCampaign,
    updateCampaign: updateCampaign,
    createSubmission: createSubmission,
    updateSubmission: updateSubmission,
    deleteSubmission: deleteSubmission
  };
})(window);
