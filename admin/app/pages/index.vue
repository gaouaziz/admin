<template>
  <div class="page-wrap">
    <div class="page-eyebrow"><span class="eyebrow-line"></span> OPÉRATIONS QUOTIDIENNES</div>
    <h1 class="page-title">Bonjour, {{ user?.name || 'Administrateur' }}</h1>
    <p class="page-subtitle">Votre espace de gestion à Casablanca en un coup d’œil.</p>

    <section class="overview-grid">
      <article class="panel welcome-card">
        <div class="welcome-copy">
          <span class="welcome-tag">VOTRE ESPACE</span>
          <h2>Tout au même endroit.</h2>
          <p>Gérez vos relations clients et le suivi de votre activité de location.</p>
          <NuxtLink to="/clients" class="primary-btn">Voir les clients <span aria-hidden="true">→</span></NuxtLink>
        </div>
      </article>
      <article class="panel overview-note">
        <div class="note-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19V5m0 14h16M8 15l3-4 3 2 5-6"/><path d="M16 7h3v3"/></svg></div>
        <div class="note-title">Une vue claire de chaque client</div>
        <p>Retrouvez facilement les coordonnées, documents et informations sur le permis.</p>
        <NuxtLink to="/clients" class="text-link">Accéder aux clients <span>↗</span></NuxtLink>
        <div class="note-decoration">01</div>
      </article>
    </section>

    <div class="section-heading"><div><h2>Accès rapides</h2><p>Reprenez là où vous en étiez.</p></div></div>
    <NuxtLink to="/clients" class="shortcut-card panel">
      <span class="shortcut-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.25"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0M16 5.5a3.25 3.25 0 0 1 0 6.25M17 14a5 5 0 0 1 3.5 4.75"/></svg></span>
      <span class="shortcut-copy"><strong>Répertoire clients</strong><small>Consultez et gérez vos fiches clients</small></span>
      <span class="shortcut-arrow">↗</span>
    </NuxtLink>
  </div>
</template>

<script setup lang="ts">
const { user } = useUserSession()
</script>

<style scoped>
.overview-grid{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(220px,.8fr);gap:15px;margin-top:30px}.welcome-card{min-height:244px;position:relative;overflow:hidden;display:flex;align-items:center;padding:27px 31px;background:linear-gradient(112deg,#fff 0%,#fff 49%,#fff3cc 100%)}.welcome-copy{max-width:325px;position:relative;z-index:2}.welcome-tag{font-size:11px;color:#a87500;letter-spacing:1.15px;font-weight:700}.welcome-card h2{font:700 26px Manrope,sans-serif;letter-spacing:-.8px;margin:11px 0 8px}.welcome-card p{font-size:13px;color:#849088;line-height:1.7;margin:0 0 18px;max-width:280px}.welcome-art{position:absolute;right:1%;top:0;width:45%;height:100%;overflow:hidden}.art-ring{position:absolute;border:1px solid #f4dfad;border-radius:50%;width:235px;height:235px;right:5%;top:9px}.ring-two{width:176px;height:176px;right:17%;top:39px;border-color:#f4dfad}.art-sun{position:absolute;width:62px;height:62px;border-radius:50%;background:#ffe49a;right:27%;top:48px}.art-road{position:absolute;bottom:-80px;right:-4%;width:270px;height:190px;border-radius:50% 50% 0 0;background:#f4dfad;transform:rotate(-12deg)}.art-car{position:absolute;right:31%;top:126px;width:71px;height:35px;border-radius:17px 19px 8px 8px;background:#b78300;color:#fff;font:800 22px Manrope,sans-serif;display:grid;place-items:center;box-shadow:0 8px 16px #b7830035;transform:rotate(-8deg)}.art-car:before,.art-car:after{content:'';position:absolute;bottom:-5px;width:11px;height:11px;border-radius:50%;background:#254334;border:2px solid #e6f1e8}.art-car:before{left:11px}.art-car:after{right:11px}.art-star{position:absolute;color:#d49a00;font-size:21px}.star-one{right:13%;top:42px}.star-two{right:49%;top:86px;font-size:14px}.overview-note{position:relative;overflow:hidden;padding:22px 21px}.note-icon{height:34px;width:34px;border-radius:9px;background:#fff3cc;color:#b78300;display:grid;place-items:center}.note-icon svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}.note-title{font:700 17px Manrope,sans-serif;margin-top:18px;max-width:190px;position:relative;z-index:1}.overview-note p{font-size:12px;color:#87928b;line-height:1.7;max-width:210px;margin:7px 0 15px;position:relative;z-index:1}.text-link{font-size:12px;color:#a87500;font-weight:700}.text-link span{margin-left:4px}.note-decoration{position:absolute;right:-1px;bottom:-27px;font:800 115px Manrope,sans-serif;color:#f5f8f5;letter-spacing:-8px}.section-heading{margin:33px 0 13px}.section-heading h2{font:700 17px Manrope,sans-serif;margin:0 0 4px}.section-heading p{font-size:12px;color:#89948d;margin:0}.shortcut-card{display:flex;align-items:center;gap:12px;padding:14px 16px;max-width:480px;transition:.16s}.shortcut-card:hover{border-color:#ead69e;transform:translateY(-1px);box-shadow:0 5px 16px #1b4e3210}.shortcut-icon{height:34px;width:34px;display:grid;place-items:center;border-radius:9px;background:#fff3cc;color:#a87500}.shortcut-icon svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}.shortcut-copy{display:grid;gap:4px;flex:1}.shortcut-copy strong{font-size:13px;font-weight:600}.shortcut-copy small{font-size:11px;color:#89948d}.shortcut-arrow{font-size:18px;color:#93a099}@media(max-width:720px){.overview-grid{grid-template-columns:1fr}.welcome-art{width:42%;opacity:.72}.welcome-card{min-height:220px;padding:23px}.overview-note{min-height:180px}}@media(max-width:430px){.welcome-art{opacity:.38;width:58%;right:-5%}.welcome-copy{max-width:270px}}
</style>
