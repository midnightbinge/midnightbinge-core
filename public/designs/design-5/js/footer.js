/* Footer facts, shared by both pages. */
(function () {
  const D = window.MIDNIGHT;
  const box = document.getElementById('foot-facts');
  if (!D || !box) return;
  const c = D.company;
  const tel = c.phone.replace(/[^+\d]/g, '');
  const ig = c.instagram.replace(/\/$/, '').split('/').pop();
  box.innerHTML = `
    <div><dt>Sold by</dt><dd>${c.seller}<br>${c.address}</dd></div>
    <div><dt>FSSAI licence</dt><dd>${c.fssai}</dd></div>
    <div><dt>Write to us</dt><dd><a href="mailto:${c.email}">${c.email}</a></dd></div>
    <div><dt>Call us</dt><dd><a href="tel:${tel}">${c.phone}</a></dd></div>
    <div><dt>Instagram</dt><dd><a href="${c.instagram}" rel="noopener">@${ig}</a></dd></div>
    <div><dt>Country of origin</dt><dd>${c.country_of_origin}</dd></div>`;
  document.querySelectorAll('[data-tagline]').forEach((el) => { el.textContent = D.story.tagline; });
})();
