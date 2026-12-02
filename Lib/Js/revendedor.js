$(document).ready(function () {
    var GLOBAL_APP_URL = 'https://sistema.bdmperformance.com.br/api/public';
    var estadosPorSigla = {};

    function getCidades(idEstado) {
        $.get(GLOBAL_APP_URL + '/cidade/forComboByEstado/' + idEstado, function (data) {
            var $city = $('select[name=city_id]');
            $city.empty().append('<option value="">Selecione a Cidade</option>');
            $.each(data, function (_, item) {
                $city.append('<option value="' + item.value + '">' + item.label + '</option>');
            });
        });
    }

    function loadEstadosBrasil() {
        $.get(GLOBAL_APP_URL + '/pais/forCombo', function (paises) {
            var brasil = paises.find(function (p) { return p.sigla === 'BRA' || p.label.indexOf('Brasil') !== -1; });
            if (!brasil) {
                brasil = paises[0];
            }
            $.get(GLOBAL_APP_URL + '/estado/forComboByPais/' + brasil.value, function (estados) {
                estados.forEach(function (e) {
                    if (e.sigla) {
                        estadosPorSigla[e.sigla] = e.value;
                    }
                });
            });
        });
    }

    $('select[name=state]').change(function () {
        var sigla = $(this).val();
        var idEstado = estadosPorSigla[sigla];
        if (idEstado) {
            getCidades(idEstado);
        }
    });

    $('#form').submit(function (event) {
        event.preventDefault();

        var $form = $(this);
        if ($form[0].checkValidity && $form[0].checkValidity() === false) {
            alert('Verifique os campos do formulário!');
            return;
        }

        var dados = {
            nome: $('input[name=name]').val(),
            email: $('input[name=email]').val(),
            telefone: $('input[name=phone]').val(),
            idCidade: $('select[name=city_id]').val(),
            cep: $('input[name=cep]').val(),
            cnpj: $('input[name=cnpj]').val(),
            cpf: $('input[name=cpf]').val(),
            site: $('input[name=site]').val(),
            mensagem: $('textarea[name=message]').val(),
            ddi: '55',
            aceitaContato: true
        };

        $('.sending--msg').removeClass('hide');
        $form.hide();

        $.ajax({
            contentType: 'application/json',
            data: JSON.stringify(dados),
            dataType: 'json',
            processData: false,
            type: 'POST',
            url: GLOBAL_APP_URL + '/contato-revendedor/',
            success: function () {
                $('.sending--msg').addClass('hide');
                $('.success--msg').removeClass('hide');
            },
            error: function () {
                $('.sending--msg').addClass('hide');
                $form.show();
                alert('Erro ao enviar formulário. Tente novamente.');
            }
        });
    });

    loadEstadosBrasil();
});
