$(document).ready(function () {

    var GLOBAL_APP_TOKEN = '';
    var GLOBAL_APP_URL = 'https://sistema.bdmperformance.com.br/api/public';

    if (window.location.hostname == "localhost") {
        GLOBAL_APP_URL = 'http://localhost/api/public';
    }
    var GLOBAL_APP_HTML_REPRESENTANTE = '';
    var GLOBAL_APP_UID_CONTATO_PARAM = '';

    function setUidContato() {
        var uidContato = location.search.split('uid=')[1];
        if (uidContato) {
            GLOBAL_APP_UID_CONTATO_PARAM = uidContato;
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
            case "cards":
                object.empty();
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
            case "cards":
                html = GLOBAL_APP_HTML_REPRESENTANTE;
                html = replaceAll(html, "{NOME}", values.empresa);
                html = replaceAll(html, "{NOME_PAIS}", values.nomePais);
                html = replaceAll(html, "{NOME_ESTADO}", values.nomeEstado);
                html = replaceAll(html, "{NOME_CIDADE}", values.nomeCidade);

                html = replaceAll(html, "{EMAIL}", values.email);
                html = replaceAll(html, "{URL_EMAIL}", "mailto:" + values.email);
                html = replaceAll(html, "{NUMERO_WHATSAPP1}", "+" + values.whatsapp1);
                html = replaceAll(html, "{URL_WHATSAPP1}", "https://api.whatsapp.com/send?phone=" + values.nrWhatsapp1);
                html = replaceAll(html, "{URL_LIGAR_WHATSAPP1}", "tel:" + values.whatsapp1);

                html = replaceAll(html, "{NUMERO_TELEFONE1}", values.telefone1);
                html = replaceAll(html, "{URL_TELEFONE1}", "tel:" + values.telefone1);
                object.append(html);

                break;
        }
    }

    function getContatoByUid(uid) {
        var url = GLOBAL_APP_URL + "/contato/" + uid;
        $.get(url, {}).done(function (data) {
            activeInactiveLoading(false);
            $(".container-rep-cards").removeClass("hide");
            addValues($("#divSucesso"), data, "cards");
            setTimeout(function () {
                $('#divSucesso').get(0).scrollIntoView();
            }, 500)
        });
    }

    function Main() {
        GLOBAL_APP_HTML_REPRESENTANTE = $("#divSucesso").html();
        setUidContato();
        getContatoByUid(GLOBAL_APP_UID_CONTATO_PARAM);
    }

    Main();

});