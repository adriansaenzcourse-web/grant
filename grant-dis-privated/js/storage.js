/* js/storage.js - localStorage persistence layer with schema versioning */
(function(){
  var KEYS = {
    PROFILES: 'gw_profiles_v1',
    SETTINGS: 'gw_settings_v1',
    ACTIVE: 'gw_active_profile_id',
    AUDIT: 'gw_audit_log_v1'
  };

  function uid(prefix){
    return (prefix||'id') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2,7);
  }

  function readJSON(key, fallback){
    try{
      var raw = localStorage.getItem(key);
      if(raw === null) return fallback;
      return JSON.parse(raw);
    }catch(e){
      console.warn('GWStorage: failed to parse', key, e);
      return fallback;
    }
  }

  function writeJSON(key, value){
    try{
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    }catch(e){
      console.error('GWStorage: failed to write', key, e);
      return false;
    }
  }

  function defaultSettings(){
    return {
      schemaVersion: 1,
      language: 'en',
      activeCurrency: 'USD',
      currencyRates: {
        USD: { name: 'US Dollar', rate: 1 },
        MXN: { name: 'Mexican Peso', rate: 18.00 }
      },
      serverSubmitLabel: 'Update Bank Details',
      withdrawalModals: {
        list: [
          { id: 'wm_seed1', title: 'Withdrawal Submitted', body: 'Your withdrawal request has been received and is being processed by the disbursement department. Funds are sent to the account currently on file.', enabled: true }
        ],
        activeId: 'wm_seed1'
      },
      serverModals: {
        list: [
          { id: 'sm_seed1', title: 'Details Updated', body: 'Your account details have been securely updated on file for future disbursements.', enabled: true }
        ],
        activeId: 'sm_seed1'
      }
    };
  }

  function seedProfiles(){
    var now = Date.now();
    return [
      {
        id: 'p_demo1',
        fullName: 'Maria Gonzalez',
        createdAt: now - 8000000000,
        account: {
          bank_name: 'First National Bank',
          account_name: 'Maria Gonzalez',
          account_number_or_iban: 'US33XXXX0000000001',
          routing_or_swift: 'FNBKUS31',
          country: 'United States',
          payout_method_label: 'Wire Transfer'
        },
        grants: [
          { id: 'g_demo1', program: 'Community Health Fund', purpose: 'Equipment purchase', date: '2024-01-15', requestedAmount: 5000, approved: true, approvedAmount: 4800, fee: 25, taxRate: 0.10, status: 'approved', createdAt: now - 7000000000 },
          { id: 'g_demo2', program: 'Education Outreach Grant', purpose: 'Workshop materials', date: '2024-03-02', requestedAmount: 2000, approved: false, approvedAmount: null, fee: 0, taxRate: 0, status: 'pending', createdAt: now - 5000000000 },
          { id: 'g_demo3', program: 'Small Business Relief', purpose: 'Inventory restock', date: '2024-05-20', requestedAmount: 3000, approved: true, approvedAmount: 3000, fee: 15, taxRate: 0.08, status: 'approved', createdAt: now - 2000000000 }
        ]
      },
      {
        id: 'p_demo2',
        fullName: 'James Whitfield',
        createdAt: now - 6000000000,
        account: {
          bank_name: 'Metro Trust Bank',
          account_name: 'James Whitfield',
          account_number_or_iban: 'GB29NWBK60161331926819',
          routing_or_swift: 'NWBKGB2L',
          country: 'United Kingdom',
          payout_method_label: 'SWIFT Transfer'
        },
        grants: [
          { id: 'g_demo4', program: 'Arts & Culture Fund', purpose: 'Exhibition costs', date: '2024-02-10', requestedAmount: 7000, approved: true, approvedAmount: 6500, fee: 30, taxRate: 0.12, status: 'approved', createdAt: now - 4000000000 },
          { id: 'g_demo5', program: 'Youth Sports Initiative', purpose: 'Uniforms & travel', date: '2024-04-18', requestedAmount: 1500, approved: false, approvedAmount: null, fee: 0, taxRate: 0, status: 'rejected', createdAt: now - 1000000000 }
        ]
      }
    ];
  }

  function seed(){
    if(localStorage.getItem(KEYS.PROFILES) === null){
      writeJSON(KEYS.PROFILES, seedProfiles());
    }
    if(localStorage.getItem(KEYS.SETTINGS) === null){
      writeJSON(KEYS.SETTINGS, defaultSettings());
    }
    if(localStorage.getItem(KEYS.ACTIVE) === null){
      var profiles = readJSON(KEYS.PROFILES, []);
      if(profiles.length){ localStorage.setItem(KEYS.ACTIVE, profiles[0].id); }
    }
    if(localStorage.getItem(KEYS.AUDIT) === null){
      writeJSON(KEYS.AUDIT, []);
    }
  }

  function getProfiles(){ return readJSON(KEYS.PROFILES, []); }
  function saveProfiles(arr){ return writeJSON(KEYS.PROFILES, arr); }

  function getProfile(id){
    var list = getProfiles();
    for(var i=0;i<list.length;i++){ if(list[i].id === id) return list[i]; }
    return null;
  }

  function saveProfile(profile){
    var list = getProfiles();
    var found = false;
    for(var i=0;i<list.length;i++){
      if(list[i].id === profile.id){ list[i] = profile; found = true; break; }
    }
    if(!found) list.push(profile);
    saveProfiles(list);
  }

  function deleteProfile(id){
    var list = getProfiles().filter(function(p){ return p.id !== id; });
    saveProfiles(list);
    if(getActiveProfileId() === id){
      setActiveProfileId(list.length ? list[0].id : null);
    }
  }

  function getSettings(){
    var s = readJSON(KEYS.SETTINGS, null);
    if(!s) { s = defaultSettings(); writeJSON(KEYS.SETTINGS, s); }
    return s;
  }
  function saveSettings(obj){ return writeJSON(KEYS.SETTINGS, obj); }

  function getActiveProfileId(){
    return localStorage.getItem(KEYS.ACTIVE);
  }
  function setActiveProfileId(id){
    if(id === null){ localStorage.removeItem(KEYS.ACTIVE); }
    else{ localStorage.setItem(KEYS.ACTIVE, id); }
  }
  function getActiveProfile(){
    var id = getActiveProfileId();
    if(!id) return null;
    return getProfile(id);
  }

  function addGrant(profileId, grant){
    var profile = getProfile(profileId);
    if(!profile) return false;
    grant.id = grant.id || uid('g');
    grant.createdAt = Date.now();
    profile.grants = profile.grants || [];
    profile.grants.push(grant);
    saveProfile(profile);
    return true;
  }

  function deleteGrant(profileId, grantId){
    var profile = getProfile(profileId);
    if(!profile) return false;
    profile.grants = (profile.grants || []).filter(function(g){ return g.id !== grantId; });
    saveProfile(profile);
    return true;
  }

  function computeGrantMath(grant){
    var requested = grant.requestedAmount || 0;
    var isApproved = grant.status === 'approved' && grant.approved;
    var amount = isApproved ? (grant.approvedAmount || 0) : 0;
    var fee = isApproved ? (grant.fee || 0) : 0;
    var taxRate = isApproved ? (grant.taxRate || 0) : 0;
    var tax = amount * taxRate;
    var net = isApproved ? ((amount - tax) + fee) : 0;
    var gross = isApproved ? (amount + fee) : 0;
    return { requested: requested, tax: tax, net: net, gross: gross, isApproved: isApproved };
  }

  function computeTotals(profile){
    var totals = { available: 0, approvedTotal: 0, requestedTotal: 0, taxWithheld: 0, count: 0 };
    if(!profile || !profile.grants) return totals;
    totals.count = profile.grants.length;
    profile.grants.forEach(function(g){
      var m = computeGrantMath(g);
      totals.requestedTotal += m.requested;
      if(m.isApproved){
        totals.available += m.net;
        totals.approvedTotal += m.gross;
        totals.taxWithheld += m.tax;
      }
    });
    return totals;
  }

  function getAuditLog(){ return readJSON(KEYS.AUDIT, []); }

  function logAudit(action, details){
    var log = getAuditLog();
    log.unshift({ id: uid('a'), timestamp: Date.now(), action: action, details: details || {} });
    if(log.length > 200) log = log.slice(0, 200);
    writeJSON(KEYS.AUDIT, log);
  }

  window.GWStorage = {
    KEYS: KEYS,
    uid: uid,
    seed: seed,
    getProfiles: getProfiles,
    saveProfiles: saveProfiles,
    getProfile: getProfile,
    saveProfile: saveProfile,
    deleteProfile: deleteProfile,
    getSettings: getSettings,
    saveSettings: saveSettings,
    getActiveProfileId: getActiveProfileId,
    setActiveProfileId: setActiveProfileId,
    getActiveProfile: getActiveProfile,
    addGrant: addGrant,
    deleteGrant: deleteGrant,
    computeGrantMath: computeGrantMath,
    computeTotals: computeTotals,
    getAuditLog: getAuditLog,
    logAudit: logAudit
  };
})();
