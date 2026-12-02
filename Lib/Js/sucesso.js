$(document).ready(function () {
    var GLOBAL_APP_URL = 'https://sistema.bdmperformance.com.br/api/public';
    var GLOBAL_APP_HTML_REPRESENTANTE = '';
    var GLOBAL_APP_UID_CONTATO_PARAM = '';

    function setUidContato() {
        var params = new URLSearchParams(window.location.search);
        if (params.has('uid')) {
            GLOBAL_APP_UID_CONTATO_PARAM = params.get('uid');
        }
    }

    function activeInactiveLoading(value) {
        if (value) {
            $('.loading--msg').removeClass('hide');
        } else {
            $('.loading--msg').addClass('hide');
        }
    }

    function removeValues(object, type) {
        if (type === 'cards') {
            object.empty();
        }
    }

    function escapeRegExp(string) {
        return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    function replaceAll(str, find, replace) {
        return str.replace(new RegExp(escapeRegExp(find), 'g'), replace);
    }

    function addValues(object, values, type) {
        removeValues(object, type);
        if (type === 'cards') {
            var html = GLOBAL_APP_HTML_REPRESENTANTE;
            html = replaceAll(html, '{NOME}', values.empresa);
            html = replaceAll(html, '{NOME_PAIS}', values.nomePais);
            html = replaceAll(html, '{NOME_ESTADO}', values.nomeEstado);
            html = replaceAll(html, '{NOME_CIDADE}', values.nomeCidade);
            html = replaceAll(html, '{EMAIL}', values.email);
            html = replaceAll(html, '{URL_EMAIL}', 'mailto:' + values.email);
            html = replaceAll(html, '{NUMERO_WHATSAPP1}', values.whatsapp1);
            html = replaceAll(html, '{URL_WHATSAPP1}', 'https://api.whatsapp.com/send?phone=' + values.nrWhatsapp1);
            html = replaceAll(html, '{URL_LIGAR_WHATSAPP1}', 'tel:' + values.whatsapp1);
            html = replaceAll(html, '{NUMERO_TELEFONE1}', values.telefone1);
            html = replaceAll(html, '{URL_TELEFONE1}', 'tel:' + values.telefone1);
            object.append(html);
        }
    }

    function getContatoByUid(uid) {
        if (!uid) {
            activeInactiveLoading(false);
            return;
        }
        $.get(GLOBAL_APP_URL + '/contato/' + uid, {}).done(function (data) {
            activeInactiveLoading(false);
            $('.container-rep-cards').removeClass('hide');
            addValues($('#divCards'), data, 'cards');
            setTimeout(function () {
                $('#divCards').get(0).scrollIntoView();
            }, 500);
        }).fail(function () {
            activeInactiveLoading(false);
        });
    }

    GLOBAL_APP_HTML_REPRESENTANTE = $('#divCards').html();
    setUidContato();
    activeInactiveLoading(true);
    getContatoByUid(GLOBAL_APP_UID_CONTATO_PARAM);
});
