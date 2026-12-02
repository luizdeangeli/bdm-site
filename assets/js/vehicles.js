/**
 * Substitui GET /get-vehicle por lookup local em assets/data/vehicles/{mark_id}.json
 */
(function (window, $) {
  'use strict';

  function formatPower(value, unit) {
    if (!value && value !== 0) {
      return '';
    }
    return String(value) + unit;
  }

  function renderVehicle(data) {
    var powerOrigin = '';
    var powerReprogramming = '';
    var torkOrigin = '';
    var torkReprogramming = '';

    if (typeof data[2] !== 'undefined') {
      powerOrigin = formatPower(data[2].power_origin, 'CV');
      powerReprogramming = formatPower(data[2].power_reprogramming, 'CV');
      torkOrigin = formatPower(data[2].tork_origin, 'NM');
      torkReprogramming = formatPower(data[2].tork_reprogramming, 'NM');
    }

    $('#js-model__container h2').text(data[1].label + ' - ' + data[0].motor + ' - ' + powerOrigin);
    $('#fuel').text(data[0].fuel + ' Potência');
    $('#power-origin').text(powerOrigin);
    $('#power-reprogramming').text(powerReprogramming);
    $('#tork').text(data[0].fuel + ' Torque');
    $('#tork-origin').text(torkOrigin);
    $('#tork-reprogramming').text(torkReprogramming);

    $('html, body').animate({ scrollTop: 0 }, 800);
  }

  window.initVehiclePage = function (markId) {
    var cache = null;
    var rootPrefix = (function () {
      var scripts = document.getElementsByTagName('script');
      for (var i = 0; i < scripts.length; i++) {
        var src = scripts[i].getAttribute('src') || '';
        if (src.indexOf('assets/js/vehicles.js') !== -1) {
          return src.replace('assets/js/vehicles.js', '');
        }
      }
      return './';
    })();

    function loadCache(callback) {
      if (cache) {
        callback(cache);
        return;
      }
      $.getJSON(rootPrefix + 'assets/data/vehicles/' + markId + '.json')
        .done(function (json) {
          cache = json;
          callback(cache);
        })
        .fail(function () {
          console.error('Falha ao carregar dados de veiculos da marca ' + markId);
        });
    }

    $('#marks-select').change(function () {
      window.location.href = $(this).val();
    });

    $('.vehicle-item').click(function () {
      var model = $(this).attr('data-model');
      var vehicle = $(this).attr('data-vehicle');
      var key = model + ':' + vehicle;

      loadCache(function (data) {
        if (data[key]) {
          renderVehicle(data[key]);
        }
      });
    });
  };
})(window, window.jQuery);
