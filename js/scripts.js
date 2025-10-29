(function(){
  'use strict';

  const qs = s => document.querySelector(s);
  const qsAll = s => Array.from(document.querySelectorAll(s));

  function setYears(){
    // atualiza todas as tags com classe .site-year
    qsAll('.site-year').forEach(el => el.textContent = new Date().getFullYear());
  }

  /* Menu toggle (mobile) */
  function initMenu(){
    const btn = qs('.menu-toggle');
    const nav = qs('#main-nav');
    if(!btn || !nav) return;
    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      nav.style.display = expanded ? '' : 'block';
      // ensure focus goes to first link on open
      if(!expanded){
        const firstLink = nav.querySelector('a');
        if(firstLink) firstLink.focus();
      }
    });

    // submenu behavior for touch
    qsAll('.has-submenu > a').forEach(a => {
      a.addEventListener('click', (e) => {
        const parent = a.parentElement;
        if(window.innerWidth <= 768){
          e.preventDefault();
          parent.classList.toggle('open');
          const sub = parent.querySelector('.submenu');
          if(sub) sub.style.display = parent.classList.contains('open') ? 'block' : 'none';
        }
      });
    });
  }

  /* Modal donation */
  function initModal(){
    const modal = qs('#donationModal');
    const donateButtons = qsAll('.btn-doar');
    const closeBtn = modal ? modal.querySelector('.close') : null;
    const donationForm = qs('#donationForm');

    function openModal(campaignId = null){
      if(!modal) return;
      modal.classList.add('show');
      modal.setAttribute('aria-hidden','false');
      // focus management
      const first = modal.querySelector('input, button, textarea, select');
      if(first) first.focus();
      // if campaignId, prefill valor with suggested amount (optional)
      if(campaignId){
        const campaignCard = document.querySelector(`.campaign-card[data-id="${campaignId}"]`);
        if(campaignCard){
          const raisedEl = campaignCard.querySelector('.valor-raised');
          const metaEl = campaignCard.querySelector('.valor-meta');
          // leave these for reference, could prefill recommended amount
        }
      }
    }
    function closeModal(){
      if(!modal) return;
      modal.classList.remove('show');
      modal.setAttribute('aria-hidden','true');
      // return focus to the first donate button
      const btn = qs('.btn-doar');
      if(btn) btn.focus();
    }

    if(donateButtons.length){
      donateButtons.forEach(b => b.addEventListener('click', (e) => {
        const id = b.getAttribute('data-campaign');
        openModal(id);
      }));
    }
    if(closeBtn) closeBtn.addEventListener('click', closeModal);
    if(modal) modal.addEventListener('click', (e) => {
      if(e.target === modal) closeModal();
    });

    // keyboard: Esc to close
    document.addEventListener('keydown', (e) => {
      if(e.key === 'Escape'){
        if(modal && modal.classList.contains('show')) closeModal();
      }
    });

    if(donationForm){
      donationForm.addEventListener('submit', (e) => {
        e.preventDefault();
        // simple validation
        const nome = qs('#nomeDoador');
        const email = qs('#emailDoador');
        const valor = qs('#valor');
        const messages = [];
        if(!nome || !nome.value.trim()) messages.push('Preencha seu nome.');
        if(!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) messages.push('Informe um e-mail válido.');
        if(!valor || Number(valor.value) <= 0) messages.push('Informe um valor maior que zero.');
        const alertBox = document.createElement('div');
        alertBox.className = 'alert';
        if(messages.length){
          alertBox.classList.add('alert-error');
          alertBox.textContent = messages.join(' ');
          donationForm.prepend(alertBox);
          setTimeout(()=> alertBox.remove(), 5000);
          return;
        }
        // successful simulated donation
        const success = document.createElement('div');
        success.className = 'alert alert-success';
        success.textContent = 'Doação simulada com sucesso — obrigado!';
        donationForm.prepend(success);
        setTimeout(()=> {
          success.remove();
          closeModal();
          donationForm.reset();
        }, 1400);
      });
    }
  }

  /* Copy pix key */
  function initPix(){
    const pixBtn = qs('button[onclick="copyPix()"]') || qs('.btn-copy-pix');
    if(!pixBtn) return;
    pixBtn.addEventListener('click', () => {
      const keyEl = qs('#pixKey');
      if(!keyEl) return;
      const text = keyEl.textContent.trim();
      navigator.clipboard?.writeText(text).then(() => {
        const el = document.createElement('div');
        el.className = 'alert alert-success';
        el.textContent = 'Chave Pix copiada para a área de transferência.';
        pixBtn.parentElement.insertBefore(el, pixBtn.nextSibling);
        setTimeout(()=> el.remove(), 3000);
      }).catch(()=> {
        alert('Não foi possível copiar automaticamente. Selecione e copie manualmente a chave Pix.');
      });
    });
  }

  /* Campaign progress calculation (if values in data attributes) */
  function syncCampaigns(){
    qsAll('.campaign-card').forEach(card => {
      const meta = Number(card.getAttribute('data-meta') || 0);
      const raised = Number(card.getAttribute('data-raised') || 0);
      const percent = meta > 0 ? Math.round(raised / meta * 100) : 0;
      const progress = card.querySelector('progress');
      if(progress){
        progress.value = Math.min(percent, 100);
        progress.setAttribute('aria-valuenow', String(Math.min(percent,100)));
        progress.setAttribute('aria-valuemax', '100');
      }
      const raisedEl = card.querySelector('.valor-raised');
      const metaEl = card.querySelector('.valor-meta');
      if(raisedEl) raisedEl.textContent = raised.toLocaleString('pt-BR', {minimumFractionDigits:2, maximumFractionDigits:2});
      if(metaEl) metaEl.textContent = meta.toLocaleString('pt-BR', {minimumFractionDigits:2, maximumFractionDigits:2});
    });
  }

  /* Simple masks for cpf, phone, cep */
  function initMasks(){
    function maskCpf(v){
      return v.replace(/\D/g, '')
              .replace(/^(\d{3})(\d)/, '$1.$2')
              .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
              .replace(/\.(\d{3})(\d)/, '.$1-$2')
              .slice(0,14);
    }
    function maskPhone(v){
      v = v.replace(/\D/g,'').slice(0,11);
      return v.replace(/^(\d{2})(\d)/, '($1) $2').replace(/(\d{5})(\d)/, '$1-$2');
    }
    function maskCep(v){
      return v.replace(/\D/g,'').slice(0,8).replace(/^(\d{5})(\d)/,'$1-$2');
    }

    const cpfEl = qs('#cpf');
    const telEl = qs('#telefone');
    const cepEl = qs('#cep');

    if(cpfEl) cpfEl.addEventListener('input', e => e.target.value = maskCpf(e.target.value));
    if(telEl) telEl.addEventListener('input', e => e.target.value = maskPhone(e.target.value));
    if(cepEl) cepEl.addEventListener('input', e => e.target.value = maskCep(e.target.value));
  }

  /* Cadastro form validation */
  function initCadastro(){
    const form = qs('#cadastroForm');
    if(!form) return;
    const messagesBox = qs('#form-messages');

    function setMessage(msg, type='error'){
      if(!messagesBox) return;
      messagesBox.innerHTML = `<div class="alert ${type==='success' ? 'alert-success' : 'alert-error'}">${msg}</div>`;
      setTimeout(()=> { if(messagesBox) messagesBox.innerHTML = '' }, 5000);
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const nome = qs('#nome'); const email = qs('#email'); const cpf = qs('#cpf');
      const telefone = qs('#telefone'); const nascimento = qs('#nascimento');
      // basic checks
      if(!nome.value.trim()){ setMessage('Nome é obrigatório.'); nome.focus(); return; }
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)){ setMessage('E-mail inválido.'); email.focus(); return; }
      if(!/^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(cpf.value)){ setMessage('CPF inválido. Use o formato 000.000.000-00'); cpf.focus(); return; }
      if(!telefone.value.trim()){ setMessage('Telefone é obrigatório.'); telefone.focus(); return; }
      if(!nascimento.value){ setMessage('Data de nascimento é obrigatória.'); nascimento.focus(); return; }

      // if passed
      setMessage('Cadastro simulado com sucesso. Obrigado!', 'success');
      form.reset();
    });
  }

  /* small enhancements: fix broken external links and email anchor */
  function fixLinks(){
    // index.html contact email had href="email" — ensure mailto
    const mail = qs('a[href="email"]');
    if(mail) mail.setAttribute('href','mailto:contato@passadoresdesemestres.org');
  }

  /* init */
  document.addEventListener('DOMContentLoaded', () => {
    setYears();
    initMenu();
    initModal();
    initPix();
    syncCampaigns();
    initMasks();
    initCadastro();
    fixLinks();
    // add fade-up to main sections
    qsAll('main > section, .card, .hero img').forEach((el, i) => {
      el.classList.add('fade-up');
      el.style.animationDelay = `${i * 80}ms`;
    });
  });

  // expose copyPix() for legacy onclick usage
  window.copyPix = function(){
    const keyEl = document.querySelector('#pixKey');
    if(!keyEl) return alert('Chave Pix não encontrada.');
    navigator.clipboard?.writeText(keyEl.textContent.trim()).then(()=> {
      alert('Chave Pix copiada.');
    }).catch(()=> alert('Não foi possível copiar automaticamente.'));
  };

})();