document.addEventListener('DOMContentLoaded', () => {
  const items = Cart.get();
  if (!items.length) {
    window.location.href = '/sepet';
    return;
  }

  const fmt = (n) =>
    new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(n);

  const cfg = window.FW_CHECKOUT || { freeShippingThreshold: 500, shippingFee: 49 };
  const subtotal = Cart.total();
  const shipping = subtotal >= cfg.freeShippingThreshold ? 0 : cfg.shippingFee;
  const total = subtotal + shipping;

  const summaryItems = document.getElementById('summaryItems');
  if (summaryItems) {
    summaryItems.innerHTML = items
      .map(
        (i) =>
          `<div class="summary-row"><span>${i.title} × ${i.quantity}</span><span>${fmt(i.price * i.quantity)}</span></div>`
      )
      .join('');
  }

  const subEl = document.getElementById('summarySubtotal');
  const shipEl = document.getElementById('summaryShipping');
  const totalEl = document.getElementById('checkoutTotal');
  if (subEl) subEl.textContent = fmt(subtotal);
  if (shipEl) shipEl.textContent = shipping === 0 ? 'Ücretsiz' : fmt(shipping);
  if (totalEl) totalEl.textContent = fmt(total);

  const deliveryDate = document.getElementById('deliveryDate');
  if (deliveryDate) {
    const today = new Date();
    deliveryDate.min = today.toISOString().split('T')[0];
    const max = new Date(today);
    max.setDate(max.getDate() + 30);
    deliveryDate.max = max.toISOString().split('T')[0];
    deliveryDate.value = today.toISOString().split('T')[0];
  }

  const cardForm = document.getElementById('cardForm');
  const payCredit = document.getElementById('payCredit');

  function toggleCardForm() {
    const isCard = document.querySelector('input[name="payment_method"]:checked')?.value === 'credit_card';
    cardForm?.classList.toggle('visible', isCard);
  }

  document.querySelectorAll('input[name="payment_method"]').forEach((r) => {
    r.addEventListener('change', toggleCardForm);
  });
  toggleCardForm();

  document.getElementById('cardNumber')?.addEventListener('input', (e) => {
    let v = e.target.value.replace(/\D/g, '').slice(0, 16);
    e.target.value = v.replace(/(\d{4})(?=\d)/g, '$1 ').trim();
  });

  document.getElementById('cardExpiry')?.addEventListener('input', (e) => {
    let v = e.target.value.replace(/\D/g, '').slice(0, 4);
    if (v.length >= 2) v = v.slice(0, 2) + '/' + v.slice(2);
    e.target.value = v;
  });

  document.getElementById('checkoutForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    const payment = f.payment_method?.value;
    if (!payment) {
      window.showToast?.('Ödeme yöntemi seçin', 'error');
      return;
    }

    const body = {
      customer: {
        name: f.name.value.trim(),
        phone: f.phone.value.trim(),
        email: f.email.value.trim(),
        address: f.address.value.trim(),
        city: f.city.value.trim(),
        district: f.district.value.trim(),
      },
      recipient_name: f.recipient_name?.value.trim() || null,
      delivery_date: f.delivery_date.value,
      delivery_time_slot: f.delivery_time_slot.value,
      card_message: f.card_message?.value.trim() || null,
      items: items.map((i) => ({ product_id: i.product_id, quantity: i.quantity })),
      payment_method: payment,
      notes: f.notes.value.trim(),
    };

    if (payment === 'credit_card') {
      body.card = {
        holder: f.card_holder?.value.trim(),
        number: f.card_number?.value.replace(/\s/g, ''),
        expiry: f.card_expiry?.value,
        cvc: f.card_cvc?.value,
      };
    }

    const btn = document.getElementById('submitBtn');
    btn.disabled = true;
    btn.textContent = 'İşleniyor...';

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Sipariş oluşturulamadı');

      Cart.clear();
      f.closest('.checkout-layout').style.display = 'none';
      document.getElementById('orderSuccess').style.display = 'block';
      document.getElementById('orderNumber').textContent = data.order_number;
      document.getElementById('orderMessage').textContent = data.message || 'Teşekkür ederiz!';
    } catch (err) {
      window.showToast?.(err.message, 'error') || alert(err.message);
      btn.disabled = false;
      btn.textContent = 'Siparişi Tamamla';
    }
  });
});
