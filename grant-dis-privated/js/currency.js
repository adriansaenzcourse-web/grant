/* js/currency.js - currency table, conversion & formatting helpers (base = USD) */
(function(){

  function getRates(){
    var s = window.GWStorage.getSettings();
    return s.currencyRates || { USD: { name: 'US Dollar', rate: 1 } };
  }

  function saveRates(rates){
    var s = window.GWStorage.getSettings();
    s.currencyRates = rates;
    window.GWStorage.saveSettings(s);
  }

  function getActive(){
    var s = window.GWStorage.getSettings();
    return s.activeCurrency || 'USD';
  }

  function setActive(code){
    var s = window.GWStorage.getSettings();
    s.activeCurrency = code;
    window.GWStorage.saveSettings(s);
  }

  function addCurrency(code, name, rate){
    code = String(code).toUpperCase().trim();
    var rates = getRates();
    rates[code] = { name: name || code, rate: Number(rate) || 1 };
    saveRates(rates);
  }

  function updateRate(code, rate){
    var rates = getRates();
    if(rates[code]){
      rates[code].rate = Number(rate) || rates[code].rate;
      saveRates(rates);
    }
  }

  function deleteCurrency(code){
    if(code === 'USD') return false;
    var rates = getRates();
    delete rates[code];
    saveRates(rates);
    if(getActive() === code) setActive('USD');
    return true;
  }

  function convert(amountUSD, code){
    code = code || getActive();
    var rates = getRates();
    var rate = (rates[code] && rates[code].rate) ? rates[code].rate : 1;
    return amountUSD * rate;
  }

  function format(amountUSD, code){
    code = code || getActive();
    var converted = convert(amountUSD, code);
    try{
      return new Intl.NumberFormat('en-US', { style: 'currency', currency: code, maximumFractionDigits: 2 }).format(converted);
    }catch(e){
      return code + ' ' + converted.toFixed(2);
    }
  }

  window.GWCurrency = {
    getRates: getRates,
    saveRates: saveRates,
    getActive: getActive,
    setActive: setActive,
    addCurrency: addCurrency,
    updateRate: updateRate,
    deleteCurrency: deleteCurrency,
    convert: convert,
    format: format
  };
})();
