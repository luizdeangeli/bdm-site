$(document).ready(function () {
    var GLOBAL_APP_URL = 'https://sistema.bdmperformance.com.br/api/public';

    if (window.location.hostname == "localhost") {
        GLOBAL_APP_URL = 'http://localhost/api/public';
    }

    var GLOBAL_MODAL_COUNT = 0;
    var GLOBAL_MODAL_STATUS = false;
    var GLOBAL_MODAL_LOADING = new bootstrap.Modal('#modal-loading', {
        keyboard: false
    });

    $('#modal-loading').on('shown.bs.modal', function () {
        GLOBAL_MODAL_STATUS = true;
    });

    setInterval(function () {
        if (GLOBAL_MODAL_COUNT === 0 && GLOBAL_MODAL_STATUS) {
            GLOBAL_MODAL_LOADING.hide();
            GLOBAL_MODAL_STATUS = false;
        }
    }, 300);

    function activeInactiveLoading(value) {
        if (value) {
            setTimeout(e => {
                if (GLOBAL_MODAL_COUNT === 0) {
                    GLOBAL_MODAL_LOADING.show();
                }
                GLOBAL_MODAL_COUNT++;
            }, 100);

        } else {
            setTimeout(e => {
                GLOBAL_MODAL_COUNT--;
            }, 1000);
        }
    }

    function disabledEnabled(object, value, type) {
        switch (type) {
            case "input":
            case "select":
                object.prop("disabled", value);
                break;
        }
    }



    function removeValues(object, type) {
        switch (type) {
            case "select":
                var options = object.find('option');
                object.val("");
                object.find('option:not(:selected)').remove();
                break;

            case "cards":
                object.empty();
                break;
        }

    }

    function setValue(object, value, type) {
        switch (type) {
            case "select":
                if (value) {
                    object.val(value);
                    object.attr("x-value", value);
                    object.trigger("change");


                    if (object.val() == object.attr("x-value")) {
                        object.removeAttr("x-value");
                    }
                }

                break;

            case "input":
                if (value) {
                    object.val(value);
                    object.attr("x-value", value);
                    object.trigger("change");

                    if (object.val() == object.attr("x-value")) {
                        object.removeAttr("x-value");
                    }
                }

                break;
        }
    }

    function escapeRegExp(string) {
        return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); // $& means the whole matched string
    }

    function replaceAll(str, find, replace) {
        return str.replace(new RegExp(escapeRegExp(find), 'g'), replace);
    }

    function addValues(object, values, type) {
        removeValues(object, type);
        switch (type) {
            case "select":
                for (var i = 0; i < values.length; i++) {
                    object.append($('<option value="' + values[i].value + '">' + values[i].label + '</option>'));
                }
                break;
        }

        if (object.attr("x-value")) {
            setValue(object, object.attr("x-value"), type);
        }
    }

    function getPais() {
        var url = GLOBAL_APP_URL + "/pais/forCombo";

        disabledEnabled($("#cboPais"), true, "select");
        $.get(url, {}).done(function (data) {
            addValues($("#cboPais"), data, "select");
            disabledEnabled($("#cboPais"), false, "select");
            $("#cboPais").val("1");
            $("#cboPais").trigger("change");
        });
    }

    function getEstados(idPais) {
        var url = GLOBAL_APP_URL + "/estado/forComboByPais/" + idPais;
        disabledEnabled($("#cboEstado"), true, "select");
        $.get(url, {}).done(function (data) {
            addValues($("#cboEstado"), data, "select");
            disabledEnabled($("#cboEstado"), false, "select");
        });
    }

    function getCidades(idEstado) {
        var url = GLOBAL_APP_URL + "/cidade/forComboByEstado/" + idEstado;
        disabledEnabled($("#cboCidade"), true, "select");
        $.get(url, {}).done(function (data) {
            addValues($("#cboCidade"), data, "select");
            disabledEnabled($("#cboCidade"), false, "select");
        });
    }

    function Main() {

        $("#cboPais").change(function () {
            removeValues($("#cboEstado"), "select");
            removeValues($("#cboCidade"), "select");
            var idPais = $("#cboPais").val();
            if (idPais != "") {
                getEstados(idPais);
            }
        });

        $("#cboEstado").change(function () {
            removeValues($("#cboCidade"), "select");
            var idEstado = $("#cboEstado").val();
            if (idEstado != "") {
                getCidades(idEstado);
            }
        });

        $("#form-contato").submit(function (event) {
            event.preventDefault();

            var form = event.currentTarget;

            if (form.checkValidity() === false) {
                event.stopPropagation();
                alert('Verifique os campos do formulário!');
                return;
            }

            var url = GLOBAL_APP_URL + "/contato-remap/";

            var searchParams = new URLSearchParams(window.location.search);

            var dados = {
                nome: $("#txtNome").val(),
                email: $("#txtEmail").val(),
                ddi: $("#cboDDI").val(),
                telefone: $("#txtTelefone").val(),
                idCidade: $("#cboCidade").val(),
                utmSource: searchParams.has('utm_source') ? searchParams.get('utm_source') : "",
                utmMedium: searchParams.has('utm_medium') ? searchParams.get('utm_medium') : "",
                utmCampaign: searchParams.has('utm_campaign') ? searchParams.get('utm_campaign') : "",
                aceitaContato: true//$("#ckbConcentimento").is(":checked")
            };

            activeInactiveLoading(true);

            $.ajax({
                contentType: 'application/json',
                data: JSON.stringify(dados),
                dataType: 'json',
                processData: false,
                type: 'POST',
                url: url,
                success: function (data) {
                    activeInactiveLoading(false);
                    window.location = "../../contato-sucesso/?uid=" + data.uidContato;
                },
                error: function (error) {
                    activeInactiveLoading(false);
                    alert("Erro ao registrar contato!");
                }
            });
        });

        $("#cboDDI").change(function (event) {
            if ($("#cboDDI").val() == "+55") {
                var SPMaskBehavior = function (val) {
                    return val.replace(/\D/g, '').length === 11 ? '(00) 00000-0000' : '(00) 0000-00009';
                },
                    spOptions = {
                        onKeyPress: function (val, e, field, options) {
                            field.mask(SPMaskBehavior.apply({}, arguments), options);
                        }
                    };
                $('#txtTelefone').mask(SPMaskBehavior, spOptions);
            } else {
                $('#txtTelefone').unmask();
            }
        });

        getPais();

        $("#cboDDI").trigger("change");
    }

    Main();

    /*$("#txtNome").val("Teste Luiz");
    $("#txtEmail").val("teste@teste.com.br");
    $("#txtTelefone").val("44991333054");
    $("#cboEstado").val("1");*/

});