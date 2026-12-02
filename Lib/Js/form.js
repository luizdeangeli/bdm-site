$(document).ready(function () {


    var GLOBAL_APP_TOKEN = '';
    var GLOBAL_APP_URL = 'https://sistema.bdmperformance.com.br/api/public';
    //var GLOBAL_APP_URL = 'http://localhost/api/public';
    var GLOBAL_APP_LATITUDE = '';
    var GLOBAL_APP_LONGITUDE = '';
    var GLOBAL_APP_PAISES = [];
    var GLOBAL_APP_PAIS_PARAM = '';

    function setPaisUrl() {
        var siglaPais = location.search.split('pais=')[1];
        if (siglaPais) {
            GLOBAL_APP_PAIS_PARAM = siglaPais;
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

    function activeInactiveLoading(value) {
        if (value) {
            $(".loading--msg").removeClass("hide");
        } else {
            $(".loading--msg").addClass("hide");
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

    function getLocalizacao() {

        try {
            navigator.permissions.query({ name: 'geolocation' }).then(function (permission) {
                if (permission.state != "granted") {
                    setPaisUrl();
                }
            });
        } catch (error) {
        }

        try {
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(getLocalizacaoSucesso, getLocalizacaoErro);
            }
        } catch (error) {
            //alert("Erro 1:" + error.message);
            //setPaisUrl();
        }

    }

    function getLocalizacaoSucesso(position) {
        var url = GLOBAL_APP_URL + "/localizacao/" + position.coords.latitude + "/" + position.coords.longitude;

        GLOBAL_APP_LATITUDE = position.coords.latitude;
        GLOBAL_APP_LONGITUDE = position.coords.longitude;

        $.get(url, {}).done(function (data) {
            $("#cboPais").attr("x-value", data.idPais);
            $("#cboEstado").attr("x-value", data.idEstado);
            $("#cboCidade").attr("x-value", data.idCidade);
            setValue($("#cboPais"), data.idPais, "select");
        });
    }

    function getLocalizacaoErro(error) {
        /*switch (error.code) {
            case error.PERMISSION_DENIED:
                alert("Usuário rejeitou a solicitação de Geolocalização.")
                break;
            case error.POSITION_UNAVAILABLE:
                alert("Localização indisponível.");
                break;
            case error.TIMEOUT:
                alert("A requisição expirou.");
                break;
            case error.UNKNOWN_ERROR:
                alert("Algum erro desconhecido aconteceu.");
                break;
            default:
                alert("Erro 2:" + error.message);
        }*/
    }


    function getPais() {
        var url = GLOBAL_APP_URL + "/pais/forCombo";

        disabledEnabled($("#cboPais"), true, "select");
        $.get(url, {}).done(function (data) {
            GLOBAL_APP_PAISES = data;
            addValues($("#cboPais"), data, "select");
            disabledEnabled($("#cboPais"), false, "select");

            if (GLOBAL_APP_PAIS_PARAM) {
                for (var i = 0; i < GLOBAL_APP_PAISES.length; i++) {
                    if (GLOBAL_APP_PAISES[i].sigla == GLOBAL_APP_PAIS_PARAM) {
                        setValue($("#cboPais"), GLOBAL_APP_PAISES[i].value, "select");
                    }
                }
            }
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

            var pais = null;
            for (var i = 0; i < GLOBAL_APP_PAISES.length; i++) {
                if (GLOBAL_APP_PAISES[i].value == $(this).val()) {
                    pais = GLOBAL_APP_PAISES[i];
                }
            }

            if (pais) {
                $("#cboDDI").val("+" + pais.ddi);
                $("#cboDDI").trigger("change");
            }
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

        $("#form-representantes").submit(function (event) {
            event.preventDefault();

            var form = event.currentTarget;

            if (form.checkValidity() === false) {
                event.stopPropagation();
                alert('Verifique os campos do formulário!');
                return;
            }

            var url = GLOBAL_APP_URL + "/contato/";

            var dados = {
                nome: $("#txtNome").val(),
                email: $("#txtEmail").val(),
                ddi: $("#cboDDI").val(),
                telefone: $("#txtTelefone").val(),
                idCidade: $("#cboCidade").val(),
                latitude: GLOBAL_APP_LATITUDE,
                longitude: GLOBAL_APP_LONGITUDE,
                aceitaContato: $("#ckbConcentimento").is(":checked")
            };

            activeInactiveLoading(true);
            //$("#divFormRepresentantes").addClass("hide");
            $('#divFormRepresentantes').hide();
            
            $.ajax({
                contentType: 'application/json',
                data: JSON.stringify(dados),
                dataType: 'json',
                processData: false,
                type: 'POST',
                url: url,
                success: function (data) {
                    window.location = "../../contato-sucesso/?uid=" + data.uidContato;
                },
                error: function () {
                    activeInactiveLoading(false);
                    alert("Device control failed");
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
        getLocalizacao();
    }

    Main();




});