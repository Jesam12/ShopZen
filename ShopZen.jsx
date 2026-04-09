function selectSize(btn, sz){
  document.querySelectorAll('.sz-btn').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  const lbl=document.getElementById('sel-size-label');
  if(lbl) lbl.textContent=sz;
}
function selectColor(dot){ document.querySelectorAll('.c-dot').forEach(d=>d.classList.remove('active')); dot.classList.add('active'); }
function pdQty(d){ const el=document.getElementById('pd-qty'); el.textContent=Math.max(1,parseInt(el.textContent)+d); }
function pdAddCart(id){
  const q=parseInt(document.getElementById('pd-qty')?.textContent||1);
  addCart(id,q);
  const btn=document.querySelector('.pd-add-btn');
  if(btn){ btn.innerHTML='<i class="bi bi-check-lg"></i> Added!'; btn.style.background='var(--success)'; setTimeout(()=>{btn.innerHTML='<i class="bi bi-bag-plus"></i> Add to Cart';btn.style.background='';},2000); }
}

/* ════ CART ════ */
function renderCart(){
  const wrap=document.getElementById('cart-content');
  if(cart.length===0){
    wrap.innerHTML=`
      <div class="col-12">
        <div class="empty-cart-box">
          <span class="empty-cart-icon">🛍️</span>
          <h3 class="empty-cart-title">Your cart is empty</h3>
          <p style="color:var(--muted);margin-bottom:24px;font-size:.88rem;">Add some products to get started!</p>
          <button class="btn-primary-sz" onclick="nav('shop')">Start Shopping <i class="bi bi-arrow-right"></i></button>
        </div>
      </div>`; return;
  }
  const sub=cart.reduce((s,i)=>s+i.price*i.qty,0);
  const ship=sub>75?0:8.99;
  const tax=sub*0.075;
  const total=sub+ship+tax;

  wrap.innerHTML=`
    <div class="col-lg-8">
      <div class="cart-table">
        <div class="cart-table-head d-none d-md-grid">
          <div class="cart-th">Product</div>
          <div class="cart-th">Price</div>
          <div class="cart-th">Quantity</div>
          <div class="cart-th">Total</div>
          <div></div>
        </div>
        ${cart.map(i=>`
          <div class="cart-row">
            <div class="cart-prod">
              <div class="cart-emoji">${i.emoji}</div>
              <div>
                <div class="cart-prod-name">${i.name}</div>
                <div class="cart-prod-cat">${i.cat}</div>
                <div class="d-md-none" style="font-size:.85rem;font-weight:600;margin-top:4px;">$${(i.price*i.qty).toFixed(2)}</div>
              </div>
            </div>
            <div class="cart-price">$${i.price.toFixed(2)}</div>
            <div>
              <div class="cart-qty">
                <button class="cart-qbtn" onclick="updateCartQty(${i.id},-1)">−</button>
                <div class="cart-qval">${i.qty}</div>
                <button class="cart-qbtn" onclick="updateCartQty(${i.id},1)">+</button>
              </div>
            </div>
            <div class="cart-total-cell">$${(i.price*i.qty).toFixed(2)}</div>
            <button class="cart-del" onclick="removeCart(${i.id})" title="Remove"><i class="bi bi-x-lg"></i></button>
          </div>`).join('')}
      </div>
    </div>
    <div class="col-lg-4">
      <div class="cart-summary-box">
        <div class="csb-title">Order Summary</div>
        <div class="csb-row"><span>Subtotal</span><span>$${sub.toFixed(2)}</span></div>
        <div class="csb-row"><span>Shipping</span><span style="color:${ship===0?'var(--success)':'inherit'}">${ship===0?'<b>Free</b>':'$'+ship.toFixed(2)}</span></div>
        ${sub<=75?`<div style="font-size:.72rem;color:var(--muted);margin-bottom:8px;background:var(--off);padding:8px 10px;">Add <b>$${(75-sub).toFixed(2)}</b> more for free shipping</div>`:''}
        <div class="csb-row"><span>Tax (7.5%)</span><span>$${tax.toFixed(2)}</span></div>
        <div class="coupon-row">
          <input class="coupon-input" placeholder="Coupon code" id="coupon-inp"/>
          <button class="coupon-btn" onclick="applyCoupon()">Apply</button>
        </div>
        <div class="csb-total"><span>Total</span><span>$${total.toFixed(2)}</span></div>
        <button class="checkout-main-btn" onclick="nav('checkout')">Proceed to Checkout <i class="bi bi-arrow-right"></i></button>
        <button class="continue-btn" onclick="nav('shop')">← Continue Shopping</button>
      </div>
    </div>`;
}

function applyCoupon(){
  const v=document.getElementById('coupon-inp').value.trim().toUpperCase();
  if(v==='ZEN15') toast('15% discount applied! ✓','bi-tag-fill');
  else toast('Invalid coupon code','bi-x-circle');
}

/* ════ CHECKOUT ════ */
function renderCheckout(){
  const steps=['Shipping','Payment','Review','Confirm'];
  const sub=cart.reduce((s,i)=>s+i.price*i.qty,0);
  const ship=sub>75?0:8.99;
  const tax=sub*0.075;
  const total=sub+ship+tax;

  const stepBar=`<div class="step-bar">${steps.map((s,i)=>`<div class="step-item${i+1===ckStep?' active':i+1<ckStep?' done':''}">${i+1<ckStep?'✓ ':''}${s}</div>`).join('')}</div>`;

  let body='';

  if(ckStep===1) body=`
    <div class="ck-box">
      <div class="ck-box-title">Shipping Information</div>
      <div class="row g-3">
        ${[['name','Full Name','col-12'],['email','Email Address','col-12'],['address','Street Address','col-12'],['city','City','col-md-8'],['zip','ZIP / Postal Code','col-md-4']].map(([k,l,c])=>`
        <div class="${c}">
          <label class="form-lbl">${l}</label>
          <input class="form-inp" placeholder="${l}" value="${ckForm[k]||''}" oninput="ckForm['${k}']=this.value"/>
        </div>`).join('')}
      </div>
    </div>
    <div class="ck-nav"><div></div><button class="ck-next-btn" onclick="ckNext()">Continue to Payment <i class="bi bi-arrow-right"></i></button></div>`;

  if(ckStep===2) body=`
    <div class="ck-box">
      <div class="ck-box-title">Payment Method</div>
      ${[['card','💳','Credit / Debit Card'],['paypal','🅿️','PayPal'],['apple','🍎','Apple Pay']].map(opt=>`
      <div class="pay-opt${ckForm.payment===opt[0]?' sel':''}" onclick="selPayment('${opt[0]}',this)">
        <div class="pay-radio"></div>
        <span class="pay-icon">${opt[1]}</span>
        <span class="pay-label">${opt[2]}</span>
      </div>`).join('')}
      ${ckForm.payment==='card'?`
      <div class="row g-3 mt-2">
        ${[['card','Card Number','col-12'],['expiry','MM / YY','col-md-6'],['cvv','CVV','col-md-6']].map(([k,l,c])=>`
        <div class="${c}">
          <label class="form-lbl">${l}</label>
          <input class="form-inp" placeholder="${l}" value="${ckForm[k]||''}" oninput="ckForm['${k}']=this.value"/>
        </div>`).join('')}
      </div>`:''}
    </div>
    <div class="ck-nav">
      <button class="ck-back-btn" onclick="ckBack()">← Back</button>
      <button class="ck-next-btn" onclick="ckNext()">Review Order <i class="bi bi-arrow-right"></i></button>
    </div>`;

  if(ckStep===3) body=`
    <div class="row g-4">
      <div class="col-lg-7">
        <div class="ck-box">
          <div class="ck-box-title">Order Review</div>
          ${cart.map(i=>`
          <div class="order-mini-item">
            <div class="order-mini-emoji">${i.emoji}</div>
            <div style="flex:1"><div style="font-weight:500;font-size:.85rem;">${i.name}</div><div style="font-size:.72rem;color:var(--muted);">Qty: ${i.qty}</div></div>
            <div style="font-weight:600;font-size:.88rem;">$${(i.price*i.qty).toFixed(2)}</div>
          </div>`).join('')}
        </div>
        <div class="ck-box">
          <div class="ck-box-title">Shipping Details</div>
          <div style="font-size:.85rem;color:var(--muted);line-height:1.8;">
            ${ckForm.name||'—'}<br>${ckForm.email||'—'}<br>${ckForm.address||'—'}, ${ckForm.city||'—'} ${ckForm.zip||'—'}
          </div>
        </div>
      </div>
      <div class="col-lg-5">
        <div class="ck-box">
          <div class="ck-box-title">Order Total</div>
          <div class="ck-summary-row"><span>Subtotal</span><span>$${sub.toFixed(2)}</span></div>
          <div class="ck-summary-row"><span>Shipping</span><span style="color:${ship===0?'var(--success)':'inherit'}">${ship===0?'Free':'$'+ship.toFixed(2)}</span></div>
          <div class="ck-summary-row"><span>Tax (7.5%)</span><span>$${tax.toFixed(2)}</span></div>
          <div class="ck-summary-total"><span>Total</span><span>$${total.toFixed(2)}</span></div>
          <div style="background:#e8f4ee;border:1px solid #b5ddc6;padding:10px 14px;margin-top:14px;font-size:.75rem;color:var(--success);display:flex;align-items:center;gap:8px;">
            <i class="bi bi-shield-check"></i> Your payment is 100% secure & encrypted.
          </div>
        </div>
      </div>
    </div>
    <div class="ck-nav">
      <button class="ck-back-btn" onclick="ckBack()">← Back</button>
      <button class="ck-next-btn" style="background:var(--gold);color:var(--black);" onclick="ckNext()"><i class="bi bi-bag-check"></i> Place Order</button>
    </div>`;

  if(ckStep===4) body=`
    <div class="success-page">
      <span class="success-check">🎉</span>
      <h2 class="success-title">Order Confirmed!</h2>
      <p class="success-sub">Thank you for your purchase. A confirmation email has been sent to <b>${ckForm.email||'your email'}</b>.</p>
      <div class="order-no-box">
        Order Number: <b>#ZEN-${Math.floor(Math.random()*90000+10000)}</b><br>
        <span style="font-size:.75rem;color:var(--muted);">Estimated delivery: 3–5 business days</span>
      </div>
      <button class="btn-primary-sz" onclick="cart=[];save();nav('shop')">Continue Shopping <i class="bi bi-arrow-right"></i></button>
    </div>`;

  document.getElementById('checkout-content').innerHTML=stepBar+body;
}

function ckNext(){
  if(ckStep<4){ ckStep++; renderCheckout(); window.scrollTo({top:0,behavior:'smooth'}); }
}
function ckBack(){
  if(ckStep>1){ ckStep--; renderCheckout(); window.scrollTo({top:0,behavior:'smooth'}); }
}
function selPayment(v, el){
  ckForm.payment=v;
  document.querySelectorAll('.pay-opt').forEach(o=>o.classList.remove('sel'));
  el.classList.add('sel');
  renderCheckout();
}

/* ════ WISHLIST ════ */
function renderWishlist(){
  const grid=document.getElementById('wishlist-grid');
  const empty=document.getElementById('wl-empty');
  if(wishlist.length===0){ grid.innerHTML=''; empty.style.display='block'; return; }
  empty.style.display='none';
  grid.innerHTML=wishlist.map(p=>cardHTML(p)).join('');
}

/* ════ NAVBAR SCROLL ════ */
window.addEventListener('scroll',()=>{
  document.getElementById('navbar').classList.toggle('shadowed',window.scrollY>10);
});

/* ════ MOBILE MENU ════ */
function toggleMobMenu(){ document.getElementById('mob-menu').classList.toggle('open'); }
function closeMobMenu(e){ if(!e||e.target===document.getElementById('mob-menu')) document.getElementById('mob-menu').classList.remove('open'); }

/* ════ INIT ════ */
updateBadges();
renderHome();