(function(){
  var KEY='mutqan_cart_v1', DKEY='mutqan_details_v1';
  function read(){ try{ return JSON.parse(localStorage.getItem(KEY)||'[]'); }catch(e){ return []; } }
  function writeCart(c){ try{ localStorage.setItem(KEY, JSON.stringify(c)); }catch(e){} sync(); }
  function readDetails(){ try{ return JSON.parse(localStorage.getItem(DKEY)||'{}'); }catch(e){ return {}; } }
  function saveDetails(d){ try{ localStorage.setItem(DKEY, JSON.stringify(d)); }catch(e){} }
  function count(){ return read().reduce(function(n,i){ return n + (i.qty||1); }, 0); }
  function money(n){ var s = (Math.round(n*100)/100).toFixed(2); return s.replace(/\.00$/,'').replace(/(\.\d)0$/,'$1'); }
  function sync(){
    var els = document.querySelectorAll('#cartCount, .cartcount');
    var c = count();
    for(var i=0;i<els.length;i++){ els[i].textContent = c; }
  }
  function add(id, qty){
    var c = read(), found = null;
    for(var i=0;i<c.length;i++){ if(c[i].id===id) found=c[i]; }
    if(found){ found.qty = (found.qty||1) + (qty||1); }
    else{
      var meta = document.getElementById('pdata-'+id);
      var item = {id:id, qty:qty||1, title:'', price:0, img:'', cur:'د.أ', dig:false, payhip:''};
      if(meta){
        item.title = meta.getAttribute('data-title')||'';
        item.price = parseFloat(meta.getAttribute('data-price')||'0');
        item.img   = meta.getAttribute('data-img')||'';
        item.cur   = meta.getAttribute('data-cur')||'د.أ';
        item.dig   = meta.getAttribute('data-dig')==='1';
        item.payhip= meta.getAttribute('data-payhip')||'';
      }
      c.push(item);
    }
    writeCart(c);
    return c;
  }
  window.MUTQAN = {read:read, write:writeCart, count:count, money:money, add:add, readDetails:readDetails, saveDetails:saveDetails};

  document.addEventListener('click', function(e){
    var b = e.target.closest('[data-add]');
    if(!b) return;
    e.preventDefault();
    add(b.getAttribute('data-add'), 1);
    if(b.getAttribute('data-go')==='cart'){ location.href='/store/cart/'; return; }
    var old = b.textContent;
    b.textContent = 'اتضاف ✓';
    b.disabled = true;
    setTimeout(function(){ b.textContent = old; b.disabled = false; }, 1100);
  });

  // product page qty stepper
  var q = document.getElementById('qty');
  if(q){
    var dec = document.getElementById('qdec'), inc = document.getElementById('qinc');
    if(dec) dec.addEventListener('click', function(){ q.value = Math.max(1, (parseInt(q.value||'1',10)||1) - 1); });
    if(inc) inc.addEventListener('click', function(){ q.value = Math.min(99, (parseInt(q.value||'1',10)||1) + 1); });
    var addBtn = document.getElementById('addBtn');
    if(addBtn) addBtn.addEventListener('click', function(){
      add(addBtn.getAttribute('data-id'), Math.max(1, parseInt(q.value||'1',10)||1));
      addBtn.textContent = 'اتضاف للسلة ✓';
      setTimeout(function(){ addBtn.textContent = 'أضف للسلة'; }, 1400);
    });
    var buyBtn = document.getElementById('buyBtn');
    if(buyBtn) buyBtn.addEventListener('click', function(){
      add(buyBtn.getAttribute('data-id'), Math.max(1, parseInt(q.value||'1',10)||1));
      location.href = '/store/cart/';
    });
  }

  document.addEventListener('DOMContentLoaded', sync);
  sync();
})();
