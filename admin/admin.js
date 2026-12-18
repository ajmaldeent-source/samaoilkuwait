(function () {
  'use strict';
  var API = '/api/admin/enquiries';
  var PAGE = 50;
  var state = { status: 'inbox', q: '', offset: 0, items: [] };
  var list = document.getElementById('list');
  var statusEl = document.getElementById('status');
  var more = document.getElementById('more');
  var tpl = document.getElementById('item');

  function say(t) { statusEl.textContent = t || ''; }

  function api(path, opts) {
    opts = opts || {};
    opts.headers = Object.assign({ Accept: 'application/json', 'X-Requested-With': 'sama-admin' }, opts.headers || {});
    opts.credentials = 'same-origin';
    return fetch(path, opts).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (body) {
        if (!r.ok) throw new Error(body.error || ('HTTP ' + r.status));
        return body;
      });
    });
  }

  function fmtDate(iso) {
    var d = new Date(iso);
    return isNaN(d) ? iso : d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  }

  function render(item) {
    var li = tpl.content.firstElementChild.cloneNode(true);
    li.dataset.id = item.id;
    li.classList.toggle('is-new', item.status === 'new');
    li.querySelector('.name').textContent = item.name;
    li.querySelector('.company').textContent = item.company ? '· ' + item.company : '';
    var pill = li.querySelector('.pill');
    pill.textContent = item.status;
    pill.className = 'pill ' + item.status;
    var t = li.querySelector('time');
    t.dateTime = item.created_at;
    t.textContent = fmtDate(item.created_at);
    var email = li.querySelector('.email');
    email.textContent = item.email;
    email.href = 'mailto:' + item.email;
    var phone = li.querySelector('.phone');
    if (item.phone) { phone.textContent = item.phone; phone.href = 'tel:' + item.phone.replace(/[^\d+]/g, ''); }
    else phone.remove();
    li.querySelector('.topic').textContent = item.topic || '';
    li.querySelector('.lang').textContent = (item.lang === 'ar' ? 'Arabic page' : 'English page') + (item.country ? ' · ' + item.country : '');
    var msg = li.querySelector('.msg');
    msg.textContent = item.message;
    msg.dir = 'auto';
    li.querySelector('.reply').href = 'mailto:' + item.email +
      '?subject=' + encodeURIComponent('Re: ' + (item.topic || 'Your enquiry') + ' | Sama Oil Field Supply');
    [].forEach.call(li.querySelectorAll('[data-set]'), function (b) {
      b.hidden = b.dataset.set === item.status;
    });
    return li;
  }

  function load(append) {
    if (!append) { state.offset = 0; state.items = []; }
    say('Loading…');
    var qs = '?status=' + encodeURIComponent(state.status) + '&limit=' + PAGE + '&offset=' + state.offset +
      (state.q ? '&q=' + encodeURIComponent(state.q) : '');
    return api(API + qs).then(function (data) {
      if (!append) list.textContent = '';
      data.items.forEach(function (it) { state.items.push(it); list.appendChild(render(it)); });
      state.offset += data.items.length;
      more.hidden = state.offset >= data.total;
      var c = data.counts;
      c.inbox = c.new + c.read + c.handled;
      [].forEach.call(document.querySelectorAll('[data-count]'), function (el) {
        el.textContent = c[el.dataset.count] ? '(' + c[el.dataset.count] + ')' : '';
      });
      say(data.total ? 'Showing ' + state.offset + ' of ' + data.total + '.' : 'No enquiries here yet.');
    }).catch(function (e) { say('Could not load enquiries: ' + e.message); });
  }

  list.addEventListener('click', function (ev) {
    var b = ev.target.closest('button');
    if (!b) return;
    var li = b.closest('.item'), id = li.dataset.id;
    if (b.hasAttribute('data-delete')) {
      if (!window.confirm('Delete this enquiry for good?')) return;
      b.disabled = true;
      api(API + '/' + id, { method: 'DELETE' }).then(function () { li.remove(); return load(false); })
        .catch(function (e) { say('Delete failed: ' + e.message); b.disabled = false; });
      return;
    }
    if (b.dataset.set) {
      b.disabled = true;
      api(API + '/' + id, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: b.dataset.set })
      }).then(function () { return load(false); })
        .catch(function (e) { say('Update failed: ' + e.message); b.disabled = false; });
    }
  });

  [].forEach.call(document.querySelectorAll('.tabs button'), function (b) {
    b.addEventListener('click', function () {
      [].forEach.call(document.querySelectorAll('.tabs button'), function (x) { x.classList.toggle('on', x === b); });
      state.status = b.dataset.status;
      load(false);
    });
  });

  var timer;
  document.getElementById('q').addEventListener('input', function (ev) {
    clearTimeout(timer);
    timer = setTimeout(function () { state.q = ev.target.value.trim(); load(false); }, 300);
  });
  document.getElementById('search').addEventListener('submit', function (ev) { ev.preventDefault(); });
  document.getElementById('refresh').addEventListener('click', function () { load(false); });
  more.addEventListener('click', function () { load(true); });

  document.getElementById('export').addEventListener('click', function () {
    var cols = ['id', 'created_at', 'status', 'name', 'company', 'email', 'phone', 'topic', 'message', 'lang', 'country'];
    var esc = function (v) {
      v = v == null ? '' : String(v);
      if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; // stop spreadsheet formula injection
      return '"' + v.replace(/"/g, '""') + '"';
    };
    var csv = [cols.join(',')].concat(state.items.map(function (it) {
      return cols.map(function (c) { return esc(it[c]); }).join(',');
    })).join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
    a.download = 'sama-enquiries-' + new Date().toISOString().slice(0, 10) + '.csv';
    document.body.appendChild(a); a.click(); a.remove();
  });

  load(false);
})();
