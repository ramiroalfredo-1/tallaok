(function () {
  'use strict';

  var Engine = window.TallaOKEngine;
  var Samples = window.TallaOKSamples;
  var Api = window.TallaOKApi;

  var GROUP_LINK_PREFIX = 'tallaok_n2_group_link_';
  var POLL_INTERVAL_MS = 12000;

  var appMode = 'demo'; // 'demo' | 'taller' | 'group'
  var demoView = 'taller'; // 'taller' | 'group'
  var activeDemoId = Samples.DEMO_CAMPAIGNS[0].id;
  var activeToken = null;
  var activeGroupToken = null;
  var activeTallerTab = 'matrix'; // 'matrix' | 'responses' | 'config'
  var campaign = null;
  var submissions = [];
  var submissionCount = 0;
  var participantSelections = {}; // garment_id -> { size, qty }
  var editingSubmissionId = null;
  var pollTimerId = null;
  var els = {};

  function cacheElements() {
    els.roleBadge = document.getElementById('roleBadge');
    els.demoSelectWrap = document.getElementById('demoSelectWrap');
    els.demoSelect = document.getElementById('demoSelect');
    els.topbarCampaignTitle = document.getElementById('topbarCampaignTitle');
    els.demoSwitchWrap = document.getElementById('demoSwitchWrap');
    els.btnDemoTaller = document.getElementById('btnDemoTaller');
    els.btnDemoParticipante = document.getElementById('btnDemoParticipante');
    els.btnPrimaryCta = document.getElementById('btnPrimaryCta');
    els.btnPrimaryCtaLabel = document.getElementById('btnPrimaryCtaLabel');
    els.feedbackBanner = document.getElementById('feedbackBanner');

    els.tallerWorkspace = document.getElementById('tallerWorkspace');
    els.tallerTitle = document.getElementById('tallerTitle');
    els.tallerSubmeta = document.getElementById('tallerSubmeta');
    els.kpiPeople = document.getElementById('kpiPeople');
    els.kpiGarments = document.getElementById('kpiGarments');
    els.kpiStatusBadge = document.getElementById('kpiStatusBadge');
    els.saveStatusBadge = document.getElementById('saveStatusBadge');
    els.btnToggleStatus = document.getElementById('btnToggleStatus');

    els.tallerTabs = document.querySelectorAll('.taller-tab');
    els.tabResponsesCount = document.getElementById('tabResponsesCount');
    els.tabPanelMatrix = document.getElementById('tabPanelMatrix');
    els.tabPanelResponses = document.getElementById('tabPanelResponses');
    els.tabPanelConfig = document.getElementById('tabPanelConfig');

    els.btnDownloadCsv = document.getElementById('btnDownloadCsv');
    els.btnPrintSheet = document.getElementById('btnPrintSheet');
    els.cutMatrixWrap = document.getElementById('cutMatrixWrap');

    els.searchResponsesInput = document.getElementById('searchResponsesInput');
    els.filterSizeSelect = document.getElementById('filterSizeSelect');
    els.submissionsListWrap = document.getElementById('submissionsListWrap');

    els.cfgTitleInput = document.getElementById('cfgTitleInput');
    els.cfgClientInput = document.getElementById('cfgClientInput');
    els.cfgWorkshopInput = document.getElementById('cfgWorkshopInput');
    els.cfgWhatsappInput = document.getElementById('cfgWhatsappInput');
    els.cfgDeadlineInput = document.getElementById('cfgDeadlineInput');
    els.cfgAskArea = document.getElementById('cfgAskArea');
    els.cfgAskEmbName = document.getElementById('cfgAskEmbName');
    els.cfgAskEmbNumber = document.getElementById('cfgAskEmbNumber');
    els.cfgMeasurementsMount = document.getElementById('cfgMeasurementsMount');
    els.btnSaveConfig = document.getElementById('btnSaveConfig');

    els.participantWorkspace = document.getElementById('participantWorkspace');
    els.partStatusPill = document.getElementById('partStatusPill');
    els.partDeadlineText = document.getElementById('partDeadlineText');
    els.partTitle = document.getElementById('partTitle');
    els.partMeta = document.getElementById('partMeta');
    els.participantClosedBox = document.getElementById('participantClosedBox');
    els.participantForm = document.getElementById('participantForm');
    els.sugChestInput = document.getElementById('sugChestInput');
    els.sugLengthInput = document.getElementById('sugLengthInput');
    els.sugResultBadge = document.getElementById('sugResultBadge');
    els.partGuideTables = document.getElementById('partGuideTables');
    els.participantGarmentsMount = document.getElementById('participantGarmentsMount');
    els.partPersonName = document.getElementById('partPersonName');
    els.partAreaWrap = document.getElementById('partAreaWrap');
    els.partAreaInput = document.getElementById('partAreaInput');
    els.partEmbNameWrap = document.getElementById('partEmbNameWrap');
    els.partEmbNameInput = document.getElementById('partEmbNameInput');
    els.partEmbNumberWrap = document.getElementById('partEmbNumberWrap');
    els.partEmbNumberInput = document.getElementById('partEmbNumberInput');
    els.partNotesInput = document.getElementById('partNotesInput');
    els.partFormError = document.getElementById('partFormError');
    els.btnSubmitSize = document.getElementById('btnSubmitSize');
    els.participantSuccessBox = document.getElementById('participantSuccessBox');
    els.partSuccessSummary = document.getElementById('partSuccessSummary');
    els.btnParticipantWhatsApp = document.getElementById('btnParticipantWhatsApp');
    els.btnRegisterAnother = document.getElementById('btnRegisterAnother');

    els.createCampaignModal = document.getElementById('createCampaignModal');
    els.btnCloseCreateModal = document.getElementById('btnCloseCreateModal');
    els.btnCancelCreateModal = document.getElementById('btnCancelCreateModal');
    els.newTitleInput = document.getElementById('newTitleInput');
    els.newClientInput = document.getElementById('newClientInput');
    els.newWorkshopInput = document.getElementById('newWorkshopInput');
    els.newWhatsappInput = document.getElementById('newWhatsappInput');
    els.newDeadlineInput = document.getElementById('newDeadlineInput');
    els.newPresetSelect = document.getElementById('newPresetSelect');
    els.newAskArea = document.getElementById('newAskArea');
    els.newAskEmbName = document.getElementById('newAskEmbName');
    els.newAskEmbNumber = document.getElementById('newAskEmbNumber');
    els.btnAddGarmentRow = document.getElementById('btnAddGarmentRow');
    els.newGarmentsList = document.getElementById('newGarmentsList');
    els.createCampaignError = document.getElementById('createCampaignError');
    els.btnSubmitCreateCampaign = document.getElementById('btnSubmitCreateCampaign');

    els.shareLinksModal = document.getElementById('shareLinksModal');
    els.btnCloseShareModal = document.getElementById('btnCloseShareModal');
    els.btnDoneShareModal = document.getElementById('btnDoneShareModal');
    els.shareGroupBlock = document.getElementById('shareGroupBlock');
    els.shareGroupUrlInput = document.getElementById('shareGroupUrlInput');
    els.btnCopyGroupUrl = document.getElementById('btnCopyGroupUrl');
    els.shareAdminUrlInput = document.getElementById('shareAdminUrlInput');
    els.btnCopyAdminUrl = document.getElementById('btnCopyAdminUrl');
    els.btnShareGroupWhatsApp = document.getElementById('btnShareGroupWhatsApp');

    els.printTitle = document.getElementById('printTitle');
    els.printMeta = document.getElementById('printMeta');
    els.printMatrixMount = document.getElementById('printMatrixMount');
    els.printDetailsMount = document.getElementById('printDetailsMount');
  }

  function showFeedback(message, type) {
    if (!message) {
      els.feedbackBanner.hidden = true;
      els.feedbackBanner.textContent = '';
      return;
    }
    els.feedbackBanner.textContent = message;
    els.feedbackBanner.className = 'feedback-banner ' + (type === 'error' ? 'is-error' : type === 'success' ? 'is-success' : 'is-info');
    els.feedbackBanner.hidden = false;
  }

  function setSaveStatus(status) {
    if (appMode !== 'taller' || !els.saveStatusBadge) {
      if (els.saveStatusBadge) els.saveStatusBadge.hidden = true;
      return;
    }
    if (!status) {
      els.saveStatusBadge.hidden = true;
      els.saveStatusBadge.textContent = '';
      return;
    }
    els.saveStatusBadge.hidden = false;
    if (status === 'saving') {
      els.saveStatusBadge.className = 'save-status-badge is-saving';
      els.saveStatusBadge.textContent = 'Guardando…';
    } else if (status === 'saved') {
      els.saveStatusBadge.className = 'save-status-badge is-saved';
      els.saveStatusBadge.textContent = 'Guardado ✓';
    } else {
      els.saveStatusBadge.className = 'save-status-badge is-error';
      els.saveStatusBadge.textContent = 'Error al guardar';
    }
  }

  function parseRouteFromHash() {
    var hash = window.location.hash || '';
    if (hash.indexOf('#taller=') === 0) {
      var t = decodeURIComponent(hash.slice(8)).trim();
      if (t) return { mode: 'taller', token: t };
    }
    if (hash.indexOf('#pedido=') === 0) {
      var g = decodeURIComponent(hash.slice(8)).trim();
      if (g) return { mode: 'group', token: g };
    }
    return { mode: 'demo', token: null };
  }

  function buildRoleLink(role, token) {
    var prefix = role === 'taller' ? '#taller=' : '#pedido=';
    return window.location.origin + window.location.pathname + prefix + encodeURIComponent(token);
  }

  function saveGroupTokenLocal(campaignId, groupToken) {
    if (!campaignId || !groupToken) return;
    try {
      localStorage.setItem(GROUP_LINK_PREFIX + campaignId, groupToken);
    } catch (_) {}
  }

  function loadGroupTokenLocal(campaignId) {
    if (!campaignId) return null;
    try {
      return localStorage.getItem(GROUP_LINK_PREFIX + campaignId) || null;
    } catch (_) {
      return null;
    }
  }

  function populateDemoSelect() {
    els.demoSelect.textContent = '';
    Samples.DEMO_CAMPAIGNS.forEach(function (item) {
      var opt = document.createElement('option');
      opt.value = item.id;
      opt.textContent = item.buttonLabel;
      els.demoSelect.appendChild(opt);
    });
    els.demoSelect.value = activeDemoId;
  }

  function ensureParticipantSelections() {
    if (!campaign || !campaign.garments_json) return;
    campaign.garments_json.forEach(function (g) {
      if (!participantSelections[g.id]) {
        var defaultSize = g.sizes.indexOf('M') !== -1 ? 'M' : (g.sizes[Math.floor(g.sizes.length / 2)] || g.sizes[0]);
        participantSelections[g.id] = { size: defaultSize, qty: 1 };
      }
    });
  }

  function renderTopbarChrome() {
    var isDemo = appMode === 'demo';
    var isTaller = appMode === 'taller';
    var isGroup = appMode === 'group';

    if (isDemo) {
      els.roleBadge.textContent = 'Demo';
      els.roleBadge.className = 'role-chip is-demo';
    } else if (isTaller) {
      els.roleBadge.textContent = 'Taller';
      els.roleBadge.className = 'role-chip is-taller';
    } else {
      els.roleBadge.textContent = 'Participante';
      els.roleBadge.className = 'role-chip is-group';
    }

    els.demoSelectWrap.hidden = !isDemo;
    els.demoSwitchWrap.hidden = !isDemo;
    els.topbarCampaignTitle.hidden = isDemo;
    if (!isDemo && campaign) {
      els.topbarCampaignTitle.textContent = campaign.title || 'Campaña';
    }

    els.btnPrimaryCta.hidden = isGroup;
    els.btnPrimaryCtaLabel.textContent = isTaller ? 'Compartir enlaces' : 'Crear campaña real';

    els.btnDemoTaller.classList.toggle('is-active', demoView === 'taller');
    els.btnDemoParticipante.classList.toggle('is-active', demoView === 'group');
  }

  function renderActiveWorkspace() {
    var showParticipant = appMode === 'group' || (appMode === 'demo' && demoView === 'group');
    els.tallerWorkspace.hidden = showParticipant;
    els.participantWorkspace.hidden = !showParticipant;

    if (showParticipant) {
      renderParticipantView();
    } else {
      renderTallerView();
    }
  }

  function buildMatrixTableElement(matrix) {
    var table = document.createElement('table');
    table.className = 'matrix-table';

    var thead = document.createElement('thead');
    var hr = document.createElement('tr');
    var thGarment = document.createElement('th');
    thGarment.textContent = 'Prenda';
    hr.appendChild(thGarment);

    matrix.allSizes.forEach(function (sz) {
      var th = document.createElement('th');
      th.textContent = sz;
      hr.appendChild(th);
    });

    var thTotal = document.createElement('th');
    thTotal.textContent = 'Total';
    hr.appendChild(thTotal);
    thead.appendChild(hr);
    table.appendChild(thead);

    var tbody = document.createElement('tbody');
    matrix.rows.forEach(function (r) {
      var tr = document.createElement('tr');
      var tdName = document.createElement('td');
      tdName.textContent = r.garmentName;
      tr.appendChild(tdName);

      matrix.allSizes.forEach(function (sz) {
        var td = document.createElement('td');
        if (r.validSizes.indexOf(sz) === -1) {
          td.textContent = '—';
          td.className = 'matrix-cell-num';
        } else {
          var val = r.counts[sz] || 0;
          td.textContent = String(val);
          td.className = 'matrix-cell-num' + (val > 0 ? ' is-nonzero' : '');
        }
        tr.appendChild(td);
      });

      var tdRowTotal = document.createElement('td');
      tdRowTotal.className = 'matrix-total-col';
      tdRowTotal.textContent = String(r.rowTotal);
      tr.appendChild(tdRowTotal);
      tbody.appendChild(tr);
    });

    var tfoot = document.createElement('tfoot');
    var fr = document.createElement('tr');
    fr.className = 'matrix-total-row';
    var tdLbl = document.createElement('td');
    tdLbl.textContent = 'Total por talla';
    fr.appendChild(tdLbl);

    matrix.allSizes.forEach(function (sz) {
      var td = document.createElement('td');
      td.textContent = String(matrix.colTotals[sz] || 0);
      fr.appendChild(td);
    });

    var tdGrand = document.createElement('td');
    tdGrand.className = 'matrix-grand-total';
    tdGrand.textContent = String(matrix.grandTotal);
    fr.appendChild(tdGrand);
    tfoot.appendChild(fr);

    table.appendChild(tbody);
    table.appendChild(tfoot);
    return table;
  }

  function renderTallerView() {
    if (!campaign) return;

    els.tallerTitle.textContent = campaign.title || 'Campaña sin título';
    var subParts = [];
    if (campaign.client_name) subParts.push('Cliente: ' + campaign.client_name);
    if (campaign.workshop) subParts.push('Taller: ' + campaign.workshop);
    if (campaign.deadline_date) subParts.push('Cierre: ' + campaign.deadline_date);
    els.tallerSubmeta.textContent = subParts.join(' · ') || 'Configura los datos en la pestaña Configuración';

    var matrix = Engine.computeCutMatrix(campaign.garments_json || [], submissions);
    els.kpiPeople.textContent = String(matrix.totalPeople);
    els.kpiGarments.textContent = String(matrix.grandTotal);
    els.tabResponsesCount.textContent = String(submissions.length);

    var isOpen = campaign.status !== 'closed';
    els.kpiStatusBadge.textContent = isOpen ? 'Abierta' : 'Cerrada';
    els.kpiStatusBadge.className = 'status-pill ' + (isOpen ? 'is-open' : 'is-closed');
    els.btnToggleStatus.textContent = isOpen ? 'Cerrar recepción' : 'Reabrir recepción';

    for (var i = 0; i < els.tallerTabs.length; i++) {
      var t = els.tallerTabs[i].getAttribute('data-taller-tab');
      var active = t === activeTallerTab;
      els.tallerTabs[i].classList.toggle('is-active', active);
      els.tallerTabs[i].setAttribute('aria-selected', active ? 'true' : 'false');
    }

    els.tabPanelMatrix.hidden = activeTallerTab !== 'matrix';
    els.tabPanelResponses.hidden = activeTallerTab !== 'responses';
    els.tabPanelConfig.hidden = activeTallerTab !== 'config';

    // 1. Matrix
    els.cutMatrixWrap.textContent = '';
    els.cutMatrixWrap.appendChild(buildMatrixTableElement(matrix));

    // 2. Filter sizes dropdown & responses
    var prevFilter = els.filterSizeSelect.value;
    els.filterSizeSelect.textContent = '';
    var optAll = document.createElement('option');
    optAll.value = '';
    optAll.textContent = 'Todas las tallas';
    els.filterSizeSelect.appendChild(optAll);
    matrix.allSizes.forEach(function (sz) {
      var o = document.createElement('option');
      o.value = sz;
      o.textContent = 'Talla ' + sz;
      els.filterSizeSelect.appendChild(o);
    });
    if (matrix.allSizes.indexOf(prevFilter) !== -1) {
      els.filterSizeSelect.value = prevFilter;
    }

    renderSubmissionsTable();

    // 3. Config form
    renderConfigForm();
  }

  function renderSubmissionsTable() {
    els.submissionsListWrap.textContent = '';
    var query = (els.searchResponsesInput.value || '').trim().toLowerCase();
    var sizeFilter = els.filterSizeSelect.value;
    var garmentMap = {};
    (campaign.garments_json || []).forEach(function (g) { garmentMap[g.id] = g.name; });

    var filtered = submissions.filter(function (s) {
      if (sizeFilter) {
        var hasSize = (s.items_json || []).some(function (it) { return it.size === sizeFilter; });
        if (!hasSize) return false;
      }
      if (query) {
        var haystack = [
          s.person_name,
          s.area_or_grade,
          s.embroidery_name,
          s.embroidery_number,
          s.notes
        ].join(' ').toLowerCase();
        if (haystack.indexOf(query) === -1) return false;
      }
      return true;
    });

    if (filtered.length === 0) {
      var emptyP = document.createElement('p');
      emptyP.className = 'panel-desc';
      emptyP.style.padding = '18px';
      emptyP.textContent = 'No hay respuestas que coincidan con el filtro.';
      els.submissionsListWrap.appendChild(emptyP);
      return;
    }

    var table = document.createElement('table');
    table.className = 'submissions-table';

    var thead = document.createElement('thead');
    var hr = document.createElement('tr');
    ['Participante', 'Área / Grado', 'Bordado / N°', 'Tallas solicitadas', 'Acciones'].forEach(function (col) {
      var th = document.createElement('th');
      th.textContent = col;
      hr.appendChild(th);
    });
    thead.appendChild(hr);
    table.appendChild(thead);

    var tbody = document.createElement('tbody');
    filtered.forEach(function (sub) {
      var tr = document.createElement('tr');

      var tdName = document.createElement('td');
      if (editingSubmissionId === sub.id) {
        var nameInp = document.createElement('input');
        nameInp.type = 'text';
        nameInp.className = 'text-input';
        nameInp.value = sub.person_name || '';
        nameInp.maxLength = 100;
        nameInp.setAttribute('data-edit-field', 'person_name');
        tdName.appendChild(nameInp);
      } else {
        var strongName = document.createElement('strong');
        strongName.textContent = sub.person_name;
        tdName.appendChild(strongName);
        if (sub.notes) {
          var noteDiv = document.createElement('div');
          noteDiv.className = 'panel-desc';
          noteDiv.textContent = sub.notes;
          tdName.appendChild(noteDiv);
        }
      }
      tr.appendChild(tdName);

      var tdArea = document.createElement('td');
      if (editingSubmissionId === sub.id) {
        var areaInp = document.createElement('input');
        areaInp.type = 'text';
        areaInp.className = 'text-input';
        areaInp.value = sub.area_or_grade || '';
        areaInp.maxLength = 80;
        areaInp.setAttribute('data-edit-field', 'area_or_grade');
        tdArea.appendChild(areaInp);
      } else {
        tdArea.textContent = sub.area_or_grade || '—';
      }
      tr.appendChild(tdArea);

      var tdEmb = document.createElement('td');
      if (editingSubmissionId === sub.id) {
        var embInp = document.createElement('input');
        embInp.type = 'text';
        embInp.className = 'text-input';
        embInp.value = sub.embroidery_name || '';
        embInp.maxLength = 40;
        embInp.placeholder = 'Bordado';
        embInp.setAttribute('data-edit-field', 'embroidery_name');
        tdEmb.appendChild(embInp);

        var numInp = document.createElement('input');
        numInp.type = 'text';
        numInp.className = 'text-input';
        numInp.style.marginTop = '4px';
        numInp.value = sub.embroidery_number || '';
        numInp.maxLength = 12;
        numInp.placeholder = 'N°';
        numInp.setAttribute('data-edit-field', 'embroidery_number');
        tdEmb.appendChild(numInp);
      } else {
        var embParts = [];
        if (sub.embroidery_name) embParts.push(sub.embroidery_name);
        if (sub.embroidery_number) embParts.push('#' + sub.embroidery_number);
        tdEmb.textContent = embParts.join(' · ') || '—';
      }
      tr.appendChild(tdEmb);

      var tdItems = document.createElement('td');
      (sub.items_json || []).forEach(function (it) {
        var span = document.createElement('span');
        span.className = 'sub-items-pill';
        span.textContent = (garmentMap[it.garment_id] || it.garment_id) + ': ' + it.size + ' × ' + it.qty;
        tdItems.appendChild(span);
      });
      tr.appendChild(tdItems);

      var tdAct = document.createElement('td');
      var actWrap = document.createElement('div');
      actWrap.className = 'sub-actions';

      if (editingSubmissionId === sub.id) {
        var btnSave = document.createElement('button');
        btnSave.type = 'button';
        btnSave.className = 'btn btn-dark btn-small';
        btnSave.textContent = 'Guardar';
        btnSave.addEventListener('click', function () {
          var nextName = tr.querySelector('[data-edit-field="person_name"]').value.trim();
          var nextArea = tr.querySelector('[data-edit-field="area_or_grade"]').value.trim();
          var nextEmb = tr.querySelector('[data-edit-field="embroidery_name"]').value.trim();
          var nextNum = tr.querySelector('[data-edit-field="embroidery_number"]').value.trim();
          if (!nextName) return;
          saveSubmissionEdit(sub.id, {
            person_name: nextName,
            area_or_grade: nextArea,
            embroidery_name: nextEmb,
            embroidery_number: nextNum
          });
        });
        var btnCancel = document.createElement('button');
        btnCancel.type = 'button';
        btnCancel.className = 'btn btn-secondary btn-small';
        btnCancel.textContent = 'Cancelar';
        btnCancel.addEventListener('click', function () {
          editingSubmissionId = null;
          renderSubmissionsTable();
        });
        actWrap.appendChild(btnSave);
        actWrap.appendChild(btnCancel);
      } else {
        var btnEdit = document.createElement('button');
        btnEdit.type = 'button';
        btnEdit.className = 'btn btn-secondary btn-small';
        btnEdit.textContent = 'Editar';
        btnEdit.addEventListener('click', function () {
          editingSubmissionId = sub.id;
          renderSubmissionsTable();
        });

        var btnDel = document.createElement('button');
        btnDel.type = 'button';
        btnDel.className = 'btn btn-secondary btn-small';
        btnDel.textContent = 'Eliminar';
        btnDel.addEventListener('click', function () {
          removeSubmission(sub.id);
        });
        actWrap.appendChild(btnEdit);
        actWrap.appendChild(btnDel);
      }
      tdAct.appendChild(actWrap);
      tr.appendChild(tdAct);
      tbody.appendChild(tr);
    });

    table.appendChild(tbody);
    els.submissionsListWrap.appendChild(table);
  }

  function renderConfigForm() {
    els.cfgTitleInput.value = campaign.title || '';
    els.cfgClientInput.value = campaign.client_name || '';
    els.cfgWorkshopInput.value = campaign.workshop || '';
    els.cfgWhatsappInput.value = campaign.workshop_whatsapp || '';
    els.cfgDeadlineInput.value = campaign.deadline_date || '';
    els.cfgAskArea.checked = Boolean(campaign.ask_area);
    els.cfgAskEmbName.checked = Boolean(campaign.ask_embroidery_name);
    els.cfgAskEmbNumber.checked = Boolean(campaign.ask_embroidery_number);

    els.cfgMeasurementsMount.textContent = '';
    (campaign.garments_json || []).forEach(function (g, gIdx) {
      var box = document.createElement('div');
      box.className = 'cfg-garment-box';

      var title = document.createElement('h3');
      title.className = 'cfg-garment-title';
      title.textContent = g.name;
      box.appendChild(title);

      var table = document.createElement('table');
      table.className = 'cm-edit-table';

      var thead = document.createElement('thead');
      var hr = document.createElement('tr');
      ['Talla', 'Ancho pecho (cm)', 'Largo total (cm)'].forEach(function (h) {
        var th = document.createElement('th');
        th.textContent = h;
        hr.appendChild(th);
      });
      thead.appendChild(hr);
      table.appendChild(thead);

      var tbody = document.createElement('tbody');
      (g.sizes || []).forEach(function (sz) {
        var m = (g.measurements_cm && g.measurements_cm[sz]) || { chest: 50, length: 70 };
        var tr = document.createElement('tr');
        var tdSz = document.createElement('td');
        tdSz.textContent = sz;
        tdSz.style.fontWeight = '700';

        var tdChest = document.createElement('td');
        var inpChest = document.createElement('input');
        inpChest.type = 'number';
        inpChest.className = 'cm-input';
        inpChest.value = String(m.chest);
        inpChest.setAttribute('data-cfg-garment', String(gIdx));
        inpChest.setAttribute('data-cfg-size', sz);
        inpChest.setAttribute('data-cfg-dim', 'chest');
        tdChest.appendChild(inpChest);

        var tdLen = document.createElement('td');
        var inpLen = document.createElement('input');
        inpLen.type = 'number';
        inpLen.className = 'cm-input';
        inpLen.value = String(m.length);
        inpLen.setAttribute('data-cfg-garment', String(gIdx));
        inpLen.setAttribute('data-cfg-size', sz);
        inpLen.setAttribute('data-cfg-dim', 'length');
        tdLen.appendChild(inpLen);

        tr.appendChild(tdSz);
        tr.appendChild(tdChest);
        tr.appendChild(tdLen);
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      box.appendChild(table);
      els.cfgMeasurementsMount.appendChild(box);
    });
  }

  function renderParticipantView() {
    if (!campaign) return;
    ensureParticipantSelections();

    var isOpen = campaign.status !== 'closed';
    els.partStatusPill.textContent = isOpen ? 'Recepción abierta' : 'Recepción cerrada';
    els.partStatusPill.className = 'status-pill ' + (isOpen ? 'is-open' : 'is-closed');
    els.partDeadlineText.textContent = campaign.deadline_date ? 'Fecha límite: ' + campaign.deadline_date : '';
    els.partTitle.textContent = campaign.title || 'Registro de tallas';

    var metaParts = [];
    if (campaign.workshop) metaParts.push(campaign.workshop);
    if (campaign.client_name) metaParts.push(campaign.client_name);
    els.partMeta.textContent = metaParts.join(' · ');

    els.participantClosedBox.hidden = isOpen;
    if (!isOpen) {
      els.participantForm.hidden = true;
      els.participantSuccessBox.hidden = true;
      return;
    }

    if (els.participantSuccessBox.hidden) {
      els.participantForm.hidden = false;
    }

    // Conditional fields
    els.partAreaWrap.hidden = !campaign.ask_area;
    els.partEmbNameWrap.hidden = !campaign.ask_embroidery_name;
    els.partEmbNumberWrap.hidden = !campaign.ask_embroidery_number;

    var chestVal = Number(els.sugChestInput.value);
    var lengthVal = Number(els.sugLengthInput.value);
    var firstGarment = (campaign.garments_json || [])[0];
    var suggestedGlobal = Engine.suggestSize(firstGarment, chestVal, lengthVal);

    if (suggestedGlobal) {
      els.sugResultBadge.hidden = false;
      els.sugResultBadge.textContent = 'Talla sugerida: ' + suggestedGlobal;
    } else {
      els.sugResultBadge.hidden = true;
    }

    // Guide tables
    els.partGuideTables.textContent = '';
    (campaign.garments_json || []).forEach(function (g) {
      var gSuggested = Engine.suggestSize(g, chestVal, lengthVal);
      var wrap = document.createElement('div');
      wrap.className = 'guide-table-wrap';

      var table = document.createElement('table');
      table.className = 'guide-table';

      var thead = document.createElement('thead');
      var hr = document.createElement('tr');
      var thG = document.createElement('th');
      thG.textContent = g.name + ' (cm)';
      hr.appendChild(thG);

      g.sizes.forEach(function (sz) {
        var th = document.createElement('th');
        th.textContent = sz;
        if (gSuggested === sz) th.className = 'is-suggested';
        hr.appendChild(th);
      });
      thead.appendChild(hr);
      table.appendChild(thead);

      var tbody = document.createElement('tbody');
      var trChest = document.createElement('tr');
      var tdCLbl = document.createElement('td');
      tdCLbl.textContent = 'A · Pecho';
      trChest.appendChild(tdCLbl);
      g.sizes.forEach(function (sz) {
        var td = document.createElement('td');
        var m = g.measurements_cm && g.measurements_cm[sz];
        td.textContent = m ? String(m.chest) : '—';
        if (gSuggested === sz) td.className = 'is-suggested';
        trChest.appendChild(td);
      });

      var trLen = document.createElement('tr');
      var tdLLbl = document.createElement('td');
      tdLLbl.textContent = 'B · Largo';
      trLen.appendChild(tdLLbl);
      g.sizes.forEach(function (sz) {
        var td = document.createElement('td');
        var m = g.measurements_cm && g.measurements_cm[sz];
        td.textContent = m ? String(m.length) : '—';
        if (gSuggested === sz) td.className = 'is-suggested';
        trLen.appendChild(td);
      });

      tbody.appendChild(trChest);
      tbody.appendChild(trLen);
      table.appendChild(tbody);
      wrap.appendChild(table);
      els.partGuideTables.appendChild(wrap);
    });

    // Garments size pills
    els.participantGarmentsMount.textContent = '';
    (campaign.garments_json || []).forEach(function (g) {
      var sel = participantSelections[g.id] || { size: g.sizes[0], qty: 1 };
      var gSuggested = Engine.suggestSize(g, chestVal, lengthVal);

      var block = document.createElement('div');
      block.className = 'part-garment-block';

      var top = document.createElement('div');
      top.className = 'part-garment-top';

      var nameSpan = document.createElement('span');
      nameSpan.className = 'part-garment-name';
      nameSpan.textContent = g.name;
      top.appendChild(nameSpan);

      var stepper = document.createElement('div');
      stepper.className = 'qty-stepper';
      var btnMinus = document.createElement('button');
      btnMinus.type = 'button';
      btnMinus.className = 'qty-btn';
      btnMinus.textContent = '−';
      btnMinus.setAttribute('aria-label', 'Reducir cantidad de ' + g.name);
      btnMinus.addEventListener('click', function () {
        if (sel.qty > 1) {
          sel.qty -= 1;
          renderParticipantView();
        }
      });

      var qtyVal = document.createElement('span');
      qtyVal.className = 'qty-val';
      qtyVal.textContent = String(sel.qty);

      var btnPlus = document.createElement('button');
      btnPlus.type = 'button';
      btnPlus.className = 'qty-btn';
      btnPlus.textContent = '+';
      btnPlus.setAttribute('aria-label', 'Aumentar cantidad de ' + g.name);
      btnPlus.addEventListener('click', function () {
        if (sel.qty < 20) {
          sel.qty += 1;
          renderParticipantView();
        }
      });

      stepper.appendChild(btnMinus);
      stepper.appendChild(qtyVal);
      stepper.appendChild(btnPlus);
      top.appendChild(stepper);
      block.appendChild(top);

      var grid = document.createElement('div');
      grid.className = 'size-pills-grid';
      g.sizes.forEach(function (sz) {
        var pill = document.createElement('button');
        pill.type = 'button';
        pill.className = 'size-pill' +
          (sel.size === sz ? ' is-selected' : '') +
          (gSuggested === sz ? ' is-suggested' : '');
        pill.textContent = sz;
        pill.addEventListener('click', function () {
          sel.size = sz;
          renderParticipantView();
        });
        grid.appendChild(pill);
      });
      block.appendChild(grid);
      els.participantGarmentsMount.appendChild(block);
    });
  }

  function renderAll() {
    renderTopbarChrome();
    renderActiveWorkspace();
  }

  function saveSubmissionEdit(subId, updates) {
    if (appMode === 'demo') {
      for (var i = 0; i < submissions.length; i++) {
        if (submissions[i].id === subId) {
          Object.assign(submissions[i], updates);
          break;
        }
      }
      editingSubmissionId = null;
      renderAll();
      return;
    }

    setSaveStatus('saving');
    Api.updateSubmission(activeToken, subId, updates).then(function (payload) {
      campaign = payload.campaign;
      submissions = payload.submissions || [];
      submissionCount = payload.submission_count || submissions.length;
      editingSubmissionId = null;
      setSaveStatus('saved');
      renderAll();
    }).catch(function (err) {
      setSaveStatus('error');
      showFeedback(err.message, 'error');
    });
  }

  function removeSubmission(subId) {
    if (appMode === 'demo') {
      submissions = submissions.filter(function (s) { return s.id !== subId; });
      renderAll();
      return;
    }

    setSaveStatus('saving');
    Api.deleteSubmission(activeToken, subId).then(function (payload) {
      campaign = payload.campaign;
      submissions = payload.submissions || [];
      submissionCount = payload.submission_count || submissions.length;
      setSaveStatus('saved');
      renderAll();
    }).catch(function (err) {
      setSaveStatus('error');
      showFeedback(err.message, 'error');
    });
  }

  function populatePrintSheet() {
    if (!campaign) return;
    var matrix = Engine.computeCutMatrix(campaign.garments_json || [], submissions);
    els.printTitle.textContent = campaign.title || 'Campaña';
    els.printMeta.textContent = [
      campaign.workshop ? 'Taller: ' + campaign.workshop : '',
      campaign.client_name ? 'Cliente: ' + campaign.client_name : '',
      'Personas: ' + matrix.totalPeople + ' · Prendas: ' + matrix.grandTotal
    ].filter(Boolean).join(' | ');

    els.printMatrixMount.textContent = '';
    els.printMatrixMount.appendChild(buildMatrixTableElement(matrix));

    els.printDetailsMount.textContent = '';
    var garmentMap = {};
    (campaign.garments_json || []).forEach(function (g) { garmentMap[g.id] = g.name; });

    var table = document.createElement('table');
    table.className = 'submissions-table';
    var thead = document.createElement('thead');
    var hr = document.createElement('tr');
    ['N°', 'Nombre', 'Área / Grado', 'Bordado / N°', 'Tallas'].forEach(function (col) {
      var th = document.createElement('th');
      th.textContent = col;
      hr.appendChild(th);
    });
    thead.appendChild(hr);
    table.appendChild(thead);

    var tbody = document.createElement('tbody');
    submissions.forEach(function (sub, idx) {
      var tr = document.createElement('tr');
      var cells = [
        String(idx + 1),
        sub.person_name || '',
        sub.area_or_grade || '—',
        [sub.embroidery_name, sub.embroidery_number ? '#' + sub.embroidery_number : ''].filter(Boolean).join(' ') || '—',
        (sub.items_json || []).map(function (it) {
          return (garmentMap[it.garment_id] || it.garment_id) + ': ' + it.size + ' × ' + it.qty;
        }).join(' | ')
      ];
      cells.forEach(function (txt) {
        var td = document.createElement('td');
        td.textContent = txt;
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    els.printDetailsMount.appendChild(table);
  }

  function addBuilderGarmentRow(defaultName) {
    var count = els.newGarmentsList.querySelectorAll('.new-garment-row').length;
    if (count >= 4) return;
    var row = document.createElement('div');
    row.className = 'new-garment-row';

    var inp = document.createElement('input');
    inp.type = 'text';
    inp.className = 'text-input';
    inp.maxLength = 80;
    inp.placeholder = 'Ej. Polo Piqué / Casaca / Pantalón';
    inp.value = defaultName || '';

    var btnRem = document.createElement('button');
    btnRem.type = 'button';
    btnRem.className = 'btn btn-secondary btn-small';
    btnRem.textContent = 'Quitar';
    btnRem.addEventListener('click', function () {
      if (els.newGarmentsList.querySelectorAll('.new-garment-row').length > 1) {
        row.remove();
      }
    });

    row.appendChild(inp);
    row.appendChild(btnRem);
    els.newGarmentsList.appendChild(row);
  }

  function openCreateCampaignModal() {
    els.createCampaignError.hidden = true;
    els.newTitleInput.value = '';
    els.newClientInput.value = '';
    els.newWorkshopInput.value = '';
    els.newWhatsappInput.value = '';
    els.newDeadlineInput.value = '';
    els.newPresetSelect.value = 'corporativo';
    els.newGarmentsList.textContent = '';
    addBuilderGarmentRow('Polo Piqué');
    addBuilderGarmentRow('Casaca Polar');
    els.createCampaignModal.hidden = false;
    els.newTitleInput.focus();
  }

  function openShareLinksModal() {
    var adminUrl = activeToken ? buildRoleLink('taller', activeToken) : '';
    var groupUrl = activeGroupToken ? buildRoleLink('group', activeGroupToken) : '';

    els.shareAdminUrlInput.value = adminUrl;
    if (groupUrl) {
      els.shareGroupBlock.hidden = false;
      els.shareGroupUrlInput.value = groupUrl;
      var inviteText = Engine.buildGroupInviteText(campaign || {}, groupUrl);
      els.btnShareGroupWhatsApp.setAttribute('href', Engine.buildWhatsAppUrl('', inviteText));
    } else {
      els.shareGroupBlock.hidden = true;
      var fallbackText = Engine.buildGroupInviteText(campaign || {}, '(usa el enlace del grupo que guardaste)');
      els.btnShareGroupWhatsApp.setAttribute('href', Engine.buildWhatsAppUrl('', fallbackText));
    }
    els.shareLinksModal.hidden = false;
  }

  function syncFromServer(silent) {
    if (appMode === 'demo' || !activeToken) return Promise.resolve();
    var activeEl = document.activeElement;
    if (silent && activeEl && (activeEl.closest('#tabPanelConfig') || activeEl.closest('.submissions-table'))) {
      return Promise.resolve();
    }
    return Api.getCampaign(activeToken).then(function (payload) {
      campaign = payload.campaign;
      submissions = payload.submissions || [];
      submissionCount = payload.submission_count || submissions.length;
      renderAll();
    }).catch(function (err) {
      if (!silent) {
        showFeedback(err.message, 'error');
        if (err.status === 404) {
          stopPolling();
        }
      }
    });
  }

  function startPolling() {
    stopPolling();
    if (appMode !== 'taller' || !activeToken) return;
    pollTimerId = setInterval(function () {
      if (!document.hidden) {
        syncFromServer(true);
      }
    }, POLL_INTERVAL_MS);
  }

  function stopPolling() {
    if (pollTimerId !== null) {
      clearInterval(pollTimerId);
      pollTimerId = null;
    }
  }

  function bindEvents() {
    window.addEventListener('hashchange', bootstrapRoute);

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && appMode === 'taller' && activeToken) {
        syncFromServer(true);
      }
    });

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') {
        els.createCampaignModal.hidden = true;
        els.shareLinksModal.hidden = true;
      }
    });

    els.demoSelect.addEventListener('change', function () {
      activeDemoId = els.demoSelect.value;
      var demo = Samples.cloneDemo(activeDemoId);
      campaign = demo.campaign;
      submissions = demo.submissions;
      participantSelections = {};
      editingSubmissionId = null;
      els.participantSuccessBox.hidden = true;
      els.participantForm.hidden = false;
      renderAll();
    });

    els.btnDemoTaller.addEventListener('click', function () {
      demoView = 'taller';
      renderAll();
    });

    els.btnDemoParticipante.addEventListener('click', function () {
      demoView = 'group';
      els.participantSuccessBox.hidden = true;
      els.participantForm.hidden = false;
      renderAll();
    });

    els.btnPrimaryCta.addEventListener('click', function () {
      if (appMode === 'taller') {
        openShareLinksModal();
      } else {
        openCreateCampaignModal();
      }
    });

    for (var i = 0; i < els.tallerTabs.length; i++) {
      els.tallerTabs[i].addEventListener('click', function (ev) {
        activeTallerTab = ev.currentTarget.getAttribute('data-taller-tab');
        renderTallerView();
      });
    }

    els.btnToggleStatus.addEventListener('click', function () {
      if (!campaign) return;
      var nextStatus = campaign.status === 'closed' ? 'open' : 'closed';
      if (appMode === 'demo') {
        campaign.status = nextStatus;
        renderAll();
        return;
      }
      setSaveStatus('saving');
      Api.updateCampaign(activeToken, { status: nextStatus }).then(function (payload) {
        campaign = payload.campaign;
        submissions = payload.submissions || [];
        setSaveStatus('saved');
        showFeedback(nextStatus === 'closed' ? 'Recepción de tallas cerrada.' : 'Recepción de tallas reabierta.', 'success');
        renderAll();
      }).catch(function (err) {
        setSaveStatus('error');
        showFeedback(err.message, 'error');
      });
    });

    els.btnDownloadCsv.addEventListener('click', function () {
      if (!campaign) return;
      var csv = Engine.buildCampaignCsv(campaign, submissions);
      var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      var slug = (campaign.title || 'tallaok').toLowerCase().replace(/[^a-z0-9]+/g, '-');
      a.href = url;
      a.download = 'tallaok-matriz-' + slug + '.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showFeedback('Excel (.csv) descargado con Matriz de Corte y detalle nominal.', 'success');
    });

    els.btnPrintSheet.addEventListener('click', function () {
      populatePrintSheet();
      window.print();
    });

    els.searchResponsesInput.addEventListener('input', renderSubmissionsTable);
    els.filterSizeSelect.addEventListener('change', renderSubmissionsTable);

    els.btnSaveConfig.addEventListener('click', function () {
      var title = Engine.sanitizeText(els.cfgTitleInput.value, 120);
      if (!title) {
        showFeedback('El nombre de campaña no puede quedar vacío.', 'error');
        return;
      }
      var updatedGarments = JSON.parse(JSON.stringify(campaign.garments_json || []));
      var inputs = els.cfgMeasurementsMount.querySelectorAll('.cm-input');
      for (var k = 0; k < inputs.length; k++) {
        var inp = inputs[k];
        var gIdx = Number(inp.getAttribute('data-cfg-garment'));
        var sz = inp.getAttribute('data-cfg-size');
        var dim = inp.getAttribute('data-cfg-dim');
        var val = Number(inp.value);
        if (updatedGarments[gIdx] && Number.isFinite(val) && val >= 10) {
          if (!updatedGarments[gIdx].measurements_cm) updatedGarments[gIdx].measurements_cm = {};
          if (!updatedGarments[gIdx].measurements_cm[sz]) updatedGarments[gIdx].measurements_cm[sz] = { chest: 50, length: 70 };
          updatedGarments[gIdx].measurements_cm[sz][dim] = Math.round(val * 10) / 10;
        }
      }

      var updates = {
        title: title,
        client_name: Engine.sanitizeText(els.cfgClientInput.value, 120),
        workshop: Engine.sanitizeText(els.cfgWorkshopInput.value, 120),
        workshop_whatsapp: els.cfgWhatsappInput.value,
        deadline_date: Engine.sanitizeText(els.cfgDeadlineInput.value, 40),
        ask_area: els.cfgAskArea.checked,
        ask_embroidery_name: els.cfgAskEmbName.checked,
        ask_embroidery_number: els.cfgAskEmbNumber.checked,
        garments_json: updatedGarments
      };

      if (appMode === 'demo') {
        Object.assign(campaign, updates);
        campaign.workshop_whatsapp = Engine.sanitizeWhatsapp(updates.workshop_whatsapp);
        showFeedback('Configuración actualizada en modo demo.', 'success');
        renderAll();
        return;
      }

      setSaveStatus('saving');
      Api.updateCampaign(activeToken, updates).then(function (payload) {
        campaign = payload.campaign;
        submissions = payload.submissions || [];
        setSaveStatus('saved');
        showFeedback('Configuración guardada en el servidor.', 'success');
        renderAll();
      }).catch(function (err) {
        setSaveStatus('error');
        showFeedback(err.message, 'error');
      });
    });

    // Sugeridor rápido en cm
    els.sugChestInput.addEventListener('input', renderParticipantView);
    els.sugLengthInput.addEventListener('input', renderParticipantView);

    // Envío de talla participante
    els.participantForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      els.partFormError.hidden = true;

      var personName = Engine.sanitizeText(els.partPersonName.value, 100);
      if (!personName) {
        els.partFormError.textContent = 'Ingresa tu nombre completo o identificador.';
        els.partFormError.hidden = false;
        els.partPersonName.focus();
        return;
      }

      var items = (campaign.garments_json || []).map(function (g) {
        var sel = participantSelections[g.id] || { size: g.sizes[0], qty: 1 };
        return { garment_id: g.id, size: sel.size, qty: sel.qty };
      });

      var payload = {
        person_name: personName,
        area_or_grade: campaign.ask_area ? Engine.sanitizeText(els.partAreaInput.value, 80) : '',
        embroidery_name: campaign.ask_embroidery_name ? Engine.sanitizeText(els.partEmbNameInput.value, 40) : '',
        embroidery_number: campaign.ask_embroidery_number ? Engine.sanitizeText(els.partEmbNumberInput.value, 12) : '',
        items_json: items,
        notes: Engine.sanitizeText(els.partNotesInput.value, 240)
      };

      if (appMode === 'demo') {
        var demoSub = Object.assign({ id: 'demo-' + Date.now() }, payload);
        submissions.push(demoSub);
        showParticipantSuccess(demoSub);
        return;
      }

      els.btnSubmitSize.disabled = true;
      els.btnSubmitSize.textContent = 'Enviando…';

      Api.createSubmission(activeToken, payload).then(function (res) {
        var saved = res.submission || payload;
        showParticipantSuccess(saved);
      }).catch(function (err) {
        els.partFormError.textContent = err.message;
        els.partFormError.hidden = false;
      }).finally(function () {
        els.btnSubmitSize.disabled = false;
        els.btnSubmitSize.textContent = 'Enviar mi talla';
      });
    });

    els.btnRegisterAnother.addEventListener('click', function () {
      els.partPersonName.value = '';
      els.partAreaInput.value = '';
      els.partEmbNameInput.value = '';
      els.partEmbNumberInput.value = '';
      els.partNotesInput.value = '';
      els.participantSuccessBox.hidden = true;
      els.participantForm.hidden = false;
      els.partPersonName.focus();
    });

    // Modal crear campaña
    els.btnCloseCreateModal.addEventListener('click', function () { els.createCampaignModal.hidden = true; });
    els.btnCancelCreateModal.addEventListener('click', function () { els.createCampaignModal.hidden = true; });
    els.btnAddGarmentRow.addEventListener('click', function () { addBuilderGarmentRow(''); });

    els.btnSubmitCreateCampaign.addEventListener('click', function () {
      els.createCampaignError.hidden = true;
      var title = Engine.sanitizeText(els.newTitleInput.value, 120);
      if (!title) {
        els.createCampaignError.textContent = 'Ingresa un nombre para la campaña.';
        els.createCampaignError.hidden = false;
        return;
      }

      var presetKey = els.newPresetSelect.value;
      var preset = Engine.SIZE_PRESETS[presetKey] || Engine.SIZE_PRESETS.corporativo;
      var rows = els.newGarmentsList.querySelectorAll('.new-garment-row input');
      var garments = [];
      for (var r = 0; r < rows.length; r++) {
        var gName = Engine.sanitizeText(rows[r].value, 80);
        if (gName) {
          garments.push({
            id: 'prenda-' + (r + 1),
            name: gName,
            sizes: preset.sizes.slice(),
            measurements_cm: JSON.parse(JSON.stringify(preset.measurements_cm))
          });
        }
      }

      if (garments.length === 0) {
        els.createCampaignError.textContent = 'Agrega al menos una prenda.';
        els.createCampaignError.hidden = false;
        return;
      }

      els.btnSubmitCreateCampaign.disabled = true;
      els.btnSubmitCreateCampaign.textContent = 'Creando…';

      Api.createCampaign({
        title: title,
        client_name: Engine.sanitizeText(els.newClientInput.value, 120),
        workshop: Engine.sanitizeText(els.newWorkshopInput.value, 120),
        workshop_whatsapp: els.newWhatsappInput.value,
        deadline_date: Engine.sanitizeText(els.newDeadlineInput.value, 40),
        ask_area: els.newAskArea.checked,
        ask_embroidery_name: els.newAskEmbName.checked,
        ask_embroidery_number: els.newAskEmbNumber.checked,
        garments_json: garments
      }).then(function (payload) {
        var tokens = payload.tokens || {};
        activeToken = tokens.admin_token;
        activeGroupToken = tokens.group_token;
        appMode = 'taller';
        campaign = payload.campaign;
        submissions = [];
        submissionCount = 0;

        if (campaign && campaign.id && activeGroupToken) {
          saveGroupTokenLocal(campaign.id, activeGroupToken);
        }

        if (window.history && window.history.replaceState) {
          window.history.replaceState(null, '', '#taller=' + encodeURIComponent(activeToken));
        } else {
          window.location.hash = '#taller=' + encodeURIComponent(activeToken);
        }

        els.createCampaignModal.hidden = true;
        renderAll();
        startPolling();
        openShareLinksModal();
        showFeedback('Campaña creada. Comparte el enlace del grupo y guarda tu enlace de taller.', 'success');
      }).catch(function (err) {
        els.createCampaignError.textContent = err.message;
        els.createCampaignError.hidden = false;
      }).finally(function () {
        els.btnSubmitCreateCampaign.disabled = false;
        els.btnSubmitCreateCampaign.textContent = 'Generar 2 enlaces';
      });
    });

    // Modal compartir enlaces
    els.btnCloseShareModal.addEventListener('click', function () { els.shareLinksModal.hidden = true; });
    els.btnDoneShareModal.addEventListener('click', function () { els.shareLinksModal.hidden = true; });

    els.btnCopyGroupUrl.addEventListener('click', function () {
      if (els.shareGroupUrlInput.value && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(els.shareGroupUrlInput.value).then(function () {
          showFeedback('Enlace para el grupo copiado.', 'success');
        });
      }
    });

    els.btnCopyAdminUrl.addEventListener('click', function () {
      if (els.shareAdminUrlInput.value && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(els.shareAdminUrlInput.value).then(function () {
          showFeedback('Enlace privado del taller copiado.', 'success');
        });
      }
    });
  }

  function showParticipantSuccess(sub) {
    var garments = campaign.garments_json || [];
    var gMap = {};
    garments.forEach(function (g) { gMap[g.id] = g.name; });
    var lines = (sub.items_json || []).map(function (it) {
      return (gMap[it.garment_id] || it.garment_id) + ': talla ' + it.size + ' × ' + it.qty;
    });
    els.partSuccessSummary.textContent = sub.person_name + '\n' + lines.join(' · ');

    var waText = Engine.buildParticipantNotifyText(campaign, sub);
    var waUrl = Engine.buildWhatsAppUrl(campaign.workshop_whatsapp || '', waText);
    els.btnParticipantWhatsApp.setAttribute('href', waUrl);

    els.participantForm.hidden = true;
    els.participantSuccessBox.hidden = false;
  }

  function bootstrapRoute() {
    var route = parseRouteFromHash();
    appMode = route.mode;
    activeToken = route.token;
    activeGroupToken = null;
    editingSubmissionId = null;
    participantSelections = {};
    els.participantSuccessBox.hidden = true;
    els.participantForm.hidden = false;

    if (appMode === 'demo') {
      stopPolling();
      var demo = Samples.cloneDemo(activeDemoId);
      campaign = demo.campaign;
      submissions = demo.submissions;
      showFeedback('', 'info');
      renderAll();
      return;
    }

    campaign = null;
    submissions = [];
    renderTopbarChrome();
    showFeedback('Cargando campaña...', 'info');

    Api.getCampaign(activeToken).then(function (payload) {
      appMode = payload.role === 'admin' ? 'taller' : 'group';
      campaign = payload.campaign;
      submissions = payload.submissions || [];
      submissionCount = payload.submission_count || 0;
      if (appMode === 'taller' && campaign && campaign.id) {
        activeGroupToken = loadGroupTokenLocal(campaign.id);
      }
      showFeedback('', 'info');
      renderAll();
      if (appMode === 'taller') {
        startPolling();
      } else {
        stopPolling();
      }
    }).catch(function (err) {
      stopPolling();
      showFeedback(err.message || 'No se pudo cargar la campaña.', 'error');
    });
  }

  function init() {
    cacheElements();
    populateDemoSelect();
    bindEvents();
    bootstrapRoute();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
