<template>
  <div class="page-wrap">
    <div class="page-heading-row">
      <div>
        <div class="page-eyebrow"><span class="eyebrow-line"></span> RELATION CLIENT</div>
        <h1 class="page-title">Clients</h1>
        <p class="page-subtitle">Retrouvez facilement toutes les informations sur vos clients.</p>
      </div>
      <button class="primary-btn add-client" type="button" @click="openCreate">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg> Ajouter un client
      </button>
    </div>

    <div class="client-stats">
      <article class="panel stat-card"><div class="stat-top"><span class="stat-label">TOTAL DES CLIENTS</span><span class="stat-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0M16 5.5a3 3 0 0 1 0 5.8M17 14a5 5 0 0 1 3.5 4.5"/></svg></span></div><div class="stat-value">{{ clients?.length ?? 0 }}</div><div class="stat-meta">Fiches dans votre répertoire</div></article>
      <button class="panel stat-card stat-card-button" :class="{ selected: statusFilter === 'ACTIVE' }" type="button" @click="setClientStatusFilter('ACTIVE')"><span class="stat-top"><span class="stat-label">CLIENTS ACTIFS</span><span class="stat-icon green"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg></span></span><span class="stat-value">{{ activeCount }}</span><span class="stat-meta">Disponibles pour une prochaine réservation</span></button>
      <button class="panel stat-card stat-card-button" :class="{ selected: statusFilter === 'LEAD' }" type="button" @click="setClientStatusFilter('LEAD')"><span class="stat-top"><span class="stat-label">PROSPECTS À SUIVRE</span><span class="stat-icon amber"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8v5m0 3h.01"/><path d="M10.3 4.6 2.8 18a1.5 1.5 0 0 0 1.3 2.2h15.8a1.5 1.5 0 0 0 1.3-2.2L13.7 4.6a2 2 0 0 0-3.4 0Z"/></svg></span></span><span class="stat-value">{{ prospectCount }}</span><span class="stat-meta">Clients à relancer</span></button>
      <button class="panel stat-card stat-card-button expired-stat" :class="{ selected: licenseFilter === 'EXPIRED' }" type="button" @click="setExpiredLicenseFilter"><span class="stat-top"><span class="stat-label">PERMIS EXPIRÉS</span><span class="stat-icon red"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8v5m0 3h.01"/><path d="M10.3 4.6 2.8 18a1.5 1.5 0 0 0 1.3 2.2h15.8a1.5 1.5 0 0 0 1.3-2.2L13.7 4.6a2 2 0 0 0-3.4 0Z"/></svg></span></span><span class="stat-value">{{ expiredLicenseCount }}</span><span class="stat-meta">À renouveler avant location</span></button>
    </div>

    <section class="panel directory-panel">
      <div class="directory-toolbar">
        <div><h2>Répertoire clients</h2><p>Recherchez et gérez les fiches clients.</p></div>
        <div class="table-tools">
          <label class="search-box"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/></svg><input v-model="search" type="search" placeholder="Rechercher un client…" aria-label="Rechercher des clients" /></label>
          <label class="filter-select"><span class="sr-only">Filtrer par statut</span><select v-model="statusFilter"><option value="">Tous les statuts</option><option value="ACTIVE">Actif</option><option value="LEAD">Prospect</option><option value="INACTIVE">Inactif</option><option value="PENDING">En attente</option></select><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg></label>
          <label class="filter-select"><span class="sr-only">Filtrer par type de client</span><select v-model="clientTypeFilter"><option value="">Tous les types</option><option value="Individual">Particulier</option><option value="Corporate">Entreprise</option></select><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg></label>
        </div>
      </div>

      <div v-if="error" class="load-error"><div class="error-symbol">!</div><div><strong>Impossible de charger les fiches clients</strong><p>Vérifiez la connexion à la base de données et l’application des migrations clients.</p><button class="secondary-btn" type="button" @click="refresh()">Réessayer</button></div></div>
      <div v-else-if="pending" class="loading-state" role="status" aria-live="polite"><img src="/logo-gaou-car.png" alt="Chargement des clients" /><span>Chargement des fiches clients…</span></div>
      <div v-else-if="filteredClients.length === 0" class="empty-state">
        <div class="empty-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.25"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0M16 5.5a3.25 3.25 0 0 1 0 6.25M17 14a5 5 0 0 1 3.5 4.75"/></svg></div>
        <h3>{{ search || statusFilter || clientTypeFilter || licenseFilter ? 'Aucun client ne correspond à vos filtres' : 'Votre répertoire est prêt' }}</h3>
        <p>{{ search || statusFilter || clientTypeFilter || licenseFilter ? 'Modifiez ou effacez vos filtres pour voir d’autres clients.' : 'Ajoutez votre premier client pour commencer à créer votre répertoire.' }}</p>
        <button v-if="search || statusFilter || clientTypeFilter || licenseFilter" class="secondary-btn" type="button" @click="clearClientFilters">Effacer les filtres</button>
        <button v-else class="primary-btn" type="button" @click="openCreate">Ajouter votre premier client</button>
      </div>
      <div v-else class="table-scroll">
        <table class="data-table">
          <thead><tr><th :aria-sort="ariaSort('name')"><button class="sort-button" type="button" @click="toggleSort('name')">CLIENT {{ sortIndicator('name') }}</button></th><th>CONTACT</th><th>TYPE</th><th>STATUT</th><th :aria-sort="ariaSort('licenseExpiryDate')"><button class="sort-button" type="button" @click="toggleSort('licenseExpiryDate')">EXPIRATION DU PERMIS {{ sortIndicator('licenseExpiryDate') }}</button></th><th :aria-sort="ariaSort('createdAt')"><button class="sort-button" type="button" @click="toggleSort('createdAt')">AJOUTÉ LE {{ sortIndicator('createdAt') }}</button></th><th><span class="sr-only">Actions</span></th></tr></thead>
          <tbody>
            <tr v-for="client in paginatedClients" :key="client.id" class="client-row" tabindex="0" :aria-label="`Afficher les détails de ${client.name}`" @click="openClientDetails(client)" @keydown.enter.self="openClientDetails(client)" @keydown.space.self.prevent="openClientDetails(client)">
              <td><div class="client-cell"><span class="client-avatar" :style="{ background: avatarColor(client.name) }">{{ initials(client.name) }}</span><span class="client-name"><strong>{{ client.name }}</strong><small v-if="clientSubtitle(client)">{{ clientSubtitle(client) }}</small></span></div></td>
              <td><div class="contact-cell"><span>{{ client.email || '—' }}</span><small>{{ client.phone || 'Aucun numéro de téléphone' }}</small></div></td>
              <td><span v-if="client.clientType === 'Corporate'" class="company-tag"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 21V5l8-2v18M12 9h8v12M8 7v.01M8 11v.01M8 15v.01M16 13v.01M16 17v.01M2 21h20"/></svg>Entreprise</span><span v-else>{{ displayClientType(client.clientType) }}</span></td>
              <td><span class="status-pill" :class="statusClass(client.clientStatus)">{{ displayStatus(client.clientStatus) }}</span></td>
              <td><div v-if="client.licenseExpiryDate" class="license-expiry" :class="licenseExpiryClass(client.licenseExpiryDate)"><span>{{ formatDate(client.licenseExpiryDate) }}</span><span v-if="licenseExpiryLabel(client.licenseExpiryDate)" class="license-badge">{{ licenseExpiryLabel(client.licenseExpiryDate) }}</span></div><span v-else>—</span></td>
              <td>{{ formatDate(client.createdAt) }}</td>
              <td><div class="row-actions"><button class="icon-btn" type="button" :aria-label="`Gérer les documents de ${client.name}`" title="Documents" @click.stop="openDocuments(client)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/></svg></button><button class="icon-btn" type="button" :aria-label="`Modifier ${client.name}`" title="Modifier" @click.stop="openModifier(client)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 5 5 5M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z"/></svg></button><button v-if="user?.role !== 'EMPLOYEE'" class="icon-btn delete-icon" type="button" :aria-label="`Supprimer ${client.name}`" title="Supprimer" @click.stop="openDeleteConfirmation(client)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg></button></div></td>
            </tr>
          </tbody>
        </table>
        <div class="table-footer"><span>Affichage <strong>{{ firstVisibleClient }}–{{ lastVisibleClient }}</strong> sur <strong>{{ filteredClients.length }}</strong> clients</span><label class="page-size-control">Lignes par page<select v-model.number="pageSize" aria-label="Nombre de clients par page"><option :value="10">10</option><option :value="25">25</option><option :value="50">50</option></select></label><nav v-if="totalPages > 1" class="pagination" aria-label="Pagination des clients"><button class="pagination-btn" type="button" :disabled="currentPage === 1" aria-label="Page précédente" @click="currentPage--">Précédent</button><span>Page <strong>{{ currentPage }}</strong> sur <strong>{{ totalPages }}</strong></span><button class="pagination-btn" type="button" :disabled="currentPage === totalPages" aria-label="Page suivante" @click="currentPage++">Suivant</button></nav><span class="footer-note"><span class="footer-dot"></span> Répertoire à jour</span></div>
      </div>
    </section>

    <div v-if="detailsClient" class="modal-backdrop" @click.self="detailsClient = null">
      <section class="modal-card details-modal" role="dialog" aria-modal="true" aria-labelledby="client-details-title">
        <div class="modal-head"><div><h2 id="client-details-title">{{ detailsClient.name }}</h2><p>Fiche client</p></div><button class="modal-close" type="button" aria-label="Fermer" @click="detailsClient = null">×</button></div>
        <div class="modal-body"><dl class="client-details-grid"><div><dt>Type</dt><dd>{{ displayClientType(detailsClient.clientType) }}</dd></div><div><dt>Statut</dt><dd><span class="status-pill" :class="statusClass(detailsClient.clientStatus)">{{ displayStatus(detailsClient.clientStatus) }}</span></dd></div><div><dt>E-mail</dt><dd>{{ detailsClient.email || '—' }}</dd></div><div><dt>Téléphone</dt><dd>{{ detailsClient.phone || '—' }}</dd></div><div><dt>Nationalité / langue</dt><dd>{{ detailsClient.nationalityLanguage || '—' }}</dd></div><div><dt>Origine</dt><dd>{{ displaySource(detailsClient.source) }}</dd></div><div><dt>Numéro de permis</dt><dd>{{ detailsClient.driversLicenseNumber || '—' }}</dd></div><div><dt>Expiration du permis</dt><dd><span v-if="detailsClient.licenseExpiryDate" :class="licenseExpiryClass(detailsClient.licenseExpiryDate)">{{ formatDate(detailsClient.licenseExpiryDate) }} {{ licenseExpiryLabel(detailsClient.licenseExpiryDate) }}</span><span v-else>—</span></dd></div><div><dt>Carte d’identité / passeport</dt><dd>{{ detailsClient.idCardPassportNumber || '—' }}</dd></div><div class="detail-notes"><dt>Notes</dt><dd>{{ detailsClient.notes || '—' }}</dd></div></dl></div>
        <div class="modal-foot"><button class="secondary-btn" type="button" @click="detailsClient = null">Fermer</button><button class="primary-btn" type="button" @click="editDetailsClient">Modifier le client</button></div>
      </section>
    </div>

    <div v-if="modalOpen" class="modal-backdrop" @click.self="closeModal">
      <section class="modal-card" role="dialog" aria-modal="true" :aria-labelledby="'client-modal-title'">
        <form @submit.prevent="saveClient">
          <div class="modal-head"><div><h2 id="client-modal-title">{{ editingId ? 'Modifier le client' : 'Ajouter un client' }}</h2><p>{{ editingId ? 'Modifiez les informations du client.' : 'Ajoutez une fiche au répertoire clients.' }}</p></div><button class="modal-close" type="button" aria-label="Fermer" @click="closeModal">×</button></div>
          <div class="modal-body">
            <div v-if="formError" class="inline-error" role="alert">{{ formError }}</div>
            <div class="form-grid" :class="{ 'has-error': formError }">
              <div class="form-field"><label class="form-label" for="client-name">Nom complet <span class="required">*</span></label><input id="client-name" v-model="form.name" class="form-control" autocomplete="name" required maxlength="160" placeholder="Ex. Salma Benali" /></div>
              <div class="form-field"><label class="form-label" for="client-type">Type de client</label><select id="client-type" v-model="form.clientType" class="form-control"><option value="">Choisir un type</option><option value="Individual">Particulier</option><option value="Corporate">Entreprise</option></select></div>
              <div class="form-field"><label class="form-label" for="client-email">Adresse e-mail</label><input id="client-email" v-model="form.email" class="form-control" type="email" autocomplete="email" placeholder="nom@exemple.com" /></div>
              <div class="form-field"><label class="form-label" for="client-phone">Téléphone</label><input id="client-phone" v-model="form.phone" class="form-control" type="tel" autocomplete="tel" placeholder="+212 6 00 00 00 00" /></div>
              <div class="form-field"><label class="form-label" for="client-nationality">Nationalité / langue</label><input id="client-nationality" v-model="form.nationalityLanguage" class="form-control" placeholder="Ex. Marocain · arabe" /></div>
              <div class="form-field"><label class="form-label" for="client-status">Statut</label><select id="client-status" v-model="form.clientStatus" class="form-control"><option value="">Non renseigné</option><option value="ACTIVE">Actif</option><option value="LEAD">Prospect</option><option value="INACTIVE">Inactif</option></select></div>
              <div class="form-field"><label class="form-label" for="client-license">Numéro de permis de conduire</label><input id="client-license" v-model="form.driversLicenseNumber" class="form-control" placeholder="Numéro de permis" /></div>
              <div class="form-field"><label class="form-label" for="client-license-expiry">Date d’expiration du permis</label><input id="client-license-expiry" v-model="form.licenseExpiryDate" class="form-control" type="date" /></div>
              <div class="form-field"><label class="form-label" for="client-id-number">N° de carte d’identité / passeport</label><input id="client-id-number" v-model="form.idCardPassportNumber" class="form-control" placeholder="Numéro du document" /></div>
              <div class="form-field"><label class="form-label" for="client-source">Origine</label><input id="client-source" v-model="form.source" class="form-control" placeholder="Administration" /></div>
              <div class="form-field full"><label class="form-label" for="client-notes">Notes</label><textarea id="client-notes" v-model="form.notes" class="form-control notes-field" rows="3" placeholder="Informations complémentaires sur ce client…"></textarea></div>
            </div>
          </div>
          <div class="modal-foot"><button class="secondary-btn" type="button" :disabled="saving" @click="closeModal">Annuler</button><button class="primary-btn" type="submit" :disabled="saving"><span v-if="saving" class="button-spinner"></span>{{ saving ? 'Enregistrement…' : editingId ? 'Enregistrer les modifications' : 'Créer le client' }}</button></div>
        </form>
      </section>
    </div>

    <div v-if="documentsClientId" class="modal-backdrop" @click.self="closeDocuments">
      <section class="modal-card documents-modal" role="dialog" aria-modal="true" aria-labelledby="documents-modal-title">
        <div class="modal-head"><div><h2 id="documents-modal-title">Documents du client</h2><p>{{ documentsClient?.name }} · Stockés sur Cloudflare R2</p></div><button class="modal-close" type="button" aria-label="Fermer" @click="closeDocuments">×</button></div>
        <div class="modal-body">
          <div v-if="documentsError" class="inline-error" role="alert">{{ documentsError }}</div>
          <div class="upload-panel"><span class="upload-symbol"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4m-4 4 4-4 4 4"/><path d="M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/></svg></span><div class="upload-copy"><strong>Téléverser un document</strong><small>PDF, JPG, PNG ou WEBP · 12 Mo maximum</small></div><input ref="documentInput" class="sr-only" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp" @change="uploadDocument" /><button class="secondary-btn" type="button" :disabled="uploading" @click="documentInput?.click()"><span v-if="uploading" class="button-spinner dark-spinner"></span>{{ uploading ? 'Envoi en cours…' : 'Choisir un fichier' }}</button></div>
          <div v-if="selectedDocuments.length" class="document-list"><div class="document-list-title">DOCUMENTS AJOUTÉS <span>{{ selectedDocuments.length }}</span></div><div v-for="document in selectedDocuments" :key="document.id" class="document-row"><span class="file-type-icon">{{ document.contentType === 'application/pdf' ? 'PDF' : 'IMG' }}</span><span class="document-copy"><a :href="document.url" target="_blank" rel="noopener noreferrer">{{ document.fileName }}</a><small>{{ formatSize(document.size) }} · {{ formatDate(document.uploadedAt) }}</small></span><button v-if="user?.role !== 'EMPLOYEE'" class="icon-btn delete-icon" type="button" :aria-label="`Supprimer ${document.fileName}`" title="Supprimer le document" @click="openDocumentDeleteConfirmation(document)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg></button></div></div>
          <div v-else class="documents-empty"><span class="empty-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/></svg></span><strong>Aucun document pour le moment</strong><small>Les documents ajoutés s’afficheront ici.</small></div>
        </div>
        <div class="modal-foot"><button class="secondary-btn" type="button" @click="closeDocuments">Terminé</button></div>
      </section>
    </div>

    <div v-if="deleteClient" class="modal-backdrop" @click.self="closeDeleteConfirmation">
      <section class="modal-card confirmation-modal" role="dialog" aria-modal="true" aria-labelledby="delete-client-title">
        <div class="modal-head"><div><h2 id="delete-client-title">Confirmation</h2><p>Suppression définitive du client</p></div><button class="modal-close" type="button" aria-label="Fermer" :disabled="deletingClient" @click="closeDeleteConfirmation">×</button></div>
        <div class="modal-body">
          <div v-if="deleteClientError" class="inline-error" role="alert">{{ deleteClientError }}</div>
          <p class="confirmation-message">Voulez-vous vraiment supprimer <strong>{{ deleteClient.name }}</strong> du répertoire clients ? Cette action est irréversible.</p>
        </div>
        <div class="modal-foot"><button class="secondary-btn" type="button" :disabled="deletingClient" @click="closeDeleteConfirmation">Annuler</button><button class="danger-btn" type="button" :disabled="deletingClient" @click="confirmRemoveClient"><span v-if="deletingClient" class="button-spinner"></span>{{ deletingClient ? 'Suppression…' : 'Supprimer le client' }}</button></div>
      </section>
    </div>

    <div v-if="deleteDocument" class="modal-backdrop" @click.self="closeDocumentDeleteConfirmation">
      <section class="modal-card confirmation-modal" role="dialog" aria-modal="true" aria-labelledby="delete-document-title">
        <div class="modal-head"><div><h2 id="delete-document-title">Confirmation</h2><p>Suppression définitive du document</p></div><button class="modal-close" type="button" aria-label="Fermer" :disabled="deletingDocument" @click="closeDocumentDeleteConfirmation">×</button></div>
        <div class="modal-body">
          <div v-if="deleteDocumentError" class="inline-error" role="alert">{{ deleteDocumentError }}</div>
          <p class="confirmation-message">Voulez-vous vraiment supprimer <strong>{{ deleteDocument.fileName }}</strong> ? Cette action est irréversible.</p>
        </div>
        <div class="modal-foot"><button class="secondary-btn" type="button" :disabled="deletingDocument" @click="closeDocumentDeleteConfirmation">Annuler</button><button class="danger-btn" type="button" :disabled="deletingDocument" @click="confirmRemoveDocument"><span v-if="deletingDocument" class="button-spinner"></span>{{ deletingDocument ? 'Suppression…' : 'Supprimer le document' }}</button></div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
interface ClientRecord {
  id: string
  name: string
  phone: string | null
  email: string | null
  clientType: string | null
  nationalityLanguage: string | null
  driversLicenseNumber: string | null
  idCardPassportNumber: string | null
  licenseExpiryDate: string | null
  documents: unknown
  source: string | null
  clientStatus: string | null
  notes: string | null
  createdAt: string
}

interface ClientForm {
  name: string
  phone: string
  email: string
  clientType: string
  nationalityLanguage: string
  driversLicenseNumber: string
  idCardPassportNumber: string
  licenseExpiryDate: string
  source: string
  clientStatus: string
  notes: string
}

interface ClientDocument {
  id: string
  key: string
  url: string
  fileName: string
  contentType: string
  size: number
  uploadedAt: string
}

const { data: clients, pending, error, refresh } = await useFetch<ClientRecord[]>('/api/clients', {
  server: false,
  default: () => [],
})
const route = useRoute()
const clientsRefreshRequest = useState<number>('clients-refresh-request', () => 0)
const hasVisitedClients = useState('clients-page-visited', () => false)
const { user } = useUserSession()
const search = ref(typeof route.query.search === 'string' ? route.query.search : '')
const statusFilter = ref(typeof route.query.status === 'string' ? route.query.status : '')
const clientTypeFilter = ref(typeof route.query.type === 'string' ? route.query.type : '')
const licenseFilter = ref(typeof route.query.license === 'string' ? route.query.license : '')
const currentPage = ref(1)
const pageSize = ref(10)
type ClientSortKey = 'name' | 'licenseExpiryDate' | 'createdAt'
const sortKey = ref<ClientSortKey>('createdAt')
const sortDirection = ref<'asc' | 'desc'>('desc')
const modalOpen = ref(false)
const saving = ref(false)
const formError = ref('')
const editingId = ref<string | null>(null)
const documentsClientId = ref<string | null>(null)
const uploading = ref(false)
const documentsError = ref('')
const deleteClient = ref<ClientRecord | null>(null)
const deletingClient = ref(false)
const deleteClientError = ref('')
const deleteDocument = ref<ClientDocument | null>(null)
const deletingDocument = ref(false)
const deleteDocumentError = ref('')
const detailsClient = ref<ClientRecord | null>(null)
const documentInput = ref<HTMLInputElement | null>(null)
const blankForm = (): ClientForm => ({ name: '', phone: '', email: '', clientType: '', nationalityLanguage: '', driversLicenseNumber: '', idCardPassportNumber: '', licenseExpiryDate: '', source: 'BACKOFFICE', clientStatus: '', notes: '' })
const form = reactive<ClientForm>(blankForm())

watch(clientsRefreshRequest, () => { void refresh() })
watch(() => route.query, (query) => {
  search.value = typeof query.search === 'string' ? query.search : ''
  statusFilter.value = typeof query.status === 'string' ? query.status : ''
  clientTypeFilter.value = typeof query.type === 'string' ? query.type : ''
  licenseFilter.value = typeof query.license === 'string' ? query.license : ''
}, { deep: true })
onMounted(() => {
  if (hasVisitedClients.value) void refresh()
  hasVisitedClients.value = true
  if (route.query.action === 'create') openCreate()
})

const filteredClients = computed(() => (clients.value ?? []).filter((client) => {
  const term = search.value.trim().toLowerCase()
  const matchesSearch = !term || [client.name, client.email, client.phone].some((value) => value?.toLowerCase().includes(term))
  const matchesStatus = !statusFilter.value || (client.clientStatus ?? '').toUpperCase() === statusFilter.value
  const matchesType = !clientTypeFilter.value || (client.clientType ?? '').toUpperCase() === clientTypeFilter.value.toUpperCase()
  const matchesLicense = !licenseFilter.value || (licenseFilter.value === 'EXPIRED' && licenseExpiryState(client.licenseExpiryDate) === 'expired') || (licenseFilter.value === 'SOON' && licenseExpiryState(client.licenseExpiryDate) === 'soon')
  return matchesSearch && matchesStatus && matchesType && matchesLicense
}).sort((a, b) => compareClients(a, b)))
const totalPages = computed(() => Math.max(1, Math.ceil(filteredClients.value.length / pageSize.value)))
const paginatedClients = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredClients.value.slice(start, start + pageSize.value)
})
const firstVisibleClient = computed(() => filteredClients.value.length ? (currentPage.value - 1) * pageSize.value + 1 : 0)
const lastVisibleClient = computed(() => Math.min(currentPage.value * pageSize.value, filteredClients.value.length))
watch([search, statusFilter, clientTypeFilter, licenseFilter, pageSize], () => { currentPage.value = 1 })
watch(totalPages, (pages) => { currentPage.value = Math.min(currentPage.value, pages) })
const activeCount = computed(() => (clients.value ?? []).filter((client) => (client.clientStatus ?? '').toUpperCase() === 'ACTIVE').length)
const prospectCount = computed(() => (clients.value ?? []).filter((client) => (client.clientStatus ?? '').toUpperCase() === 'LEAD').length)
const expiredLicenseCount = computed(() => (clients.value ?? []).filter((client) => licenseExpiryState(client.licenseExpiryDate) === 'expired').length)
const documentsClient = computed(() => (clients.value ?? []).find((client) => client.id === documentsClientId.value) ?? null)
const selectedDocuments = computed(() => {
  const data = documentsClient.value?.documents
  const files = Array.isArray(data) ? data : data && typeof data === 'object' && 'files' in data && Array.isArray(data.files) ? data.files : []
  return files.filter((item): item is ClientDocument => Boolean(item && typeof item === 'object' && 'id' in item && 'url' in item && 'fileName' in item))
})

function setClientStatusFilter(status: string) {
  statusFilter.value = statusFilter.value === status ? '' : status
  licenseFilter.value = ''
}
function clearClientFilters() {
  search.value = ''
  statusFilter.value = ''
  clientTypeFilter.value = ''
  licenseFilter.value = ''
  if (Object.keys(route.query).length) void navigateTo('/clients', { replace: true })
}
function openClientDetails(client: ClientRecord) {
  detailsClient.value = client
}
function editDetailsClient() {
  if (!detailsClient.value) return
  openModifier(detailsClient.value)
  detailsClient.value = null
}
function setExpiredLicenseFilter() {
  licenseFilter.value = licenseFilter.value === 'EXPIRED' ? '' : 'EXPIRED'
  statusFilter.value = ''
  clientTypeFilter.value = ''
}
function toggleSort(key: ClientSortKey) {
  if (sortKey.value === key) sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'
  else {
    sortKey.value = key
    sortDirection.value = key === 'createdAt' ? 'desc' : 'asc'
  }
}
function sortIndicator(key: ClientSortKey) {
  if (sortKey.value !== key) return '↕'
  return sortDirection.value === 'asc' ? '↑' : '↓'
}
function ariaSort(key: ClientSortKey) {
  return sortKey.value !== key ? 'none' : sortDirection.value === 'asc' ? 'ascending' : 'descending'
}
function compareClients(a: ClientRecord, b: ClientRecord) {
  const rawA = a[sortKey.value]
  const rawB = b[sortKey.value]
  if (!rawA && !rawB) return 0
  if (!rawA) return 1
  if (!rawB) return -1
  const comparison = sortKey.value === 'name'
    ? String(rawA).localeCompare(String(rawB), 'fr', { sensitivity: 'base' })
    : new Date(String(rawA)).getTime() - new Date(String(rawB)).getTime()
  return comparison * (sortDirection.value === 'asc' ? 1 : -1)
}
function dateKey(value: string | null) {
  if (!value) return null
  const match = value.match(/^(\d{4}-\d{2}-\d{2})/)
  return match?.[1] ?? null
}
function todayInMorocco() {
  const parts = new Intl.DateTimeFormat('en', { timeZone: 'Africa/Casablanca', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date())
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? ''
  return `${get('year')}-${get('month')}-${get('day')}`
}
function licenseDaysRemaining(value: string | null) {
  const expiry = dateKey(value)
  if (!expiry) return null
  const today = todayInMorocco()
  const toUtcDay = (day: string) => {
    const [year, month, date] = day.split('-').map(Number)
    return Date.UTC(year, month - 1, date)
  }
  return Math.round((toUtcDay(expiry) - toUtcDay(today)) / 86_400_000)
}
function licenseExpiryState(value: string | null) {
  const days = licenseDaysRemaining(value)
  if (days === null) return 'unknown'
  if (days < 0) return 'expired'
  if (days <= 30) return 'soon'
  return 'valid'
}
function licenseExpiryClass(value: string | null) {
  return `license-${licenseExpiryState(value)}`
}
function licenseExpiryLabel(value: string | null) {
  const state = licenseExpiryState(value)
  if (state === 'expired') return 'Expiré'
  if (state === 'soon') return 'Expire bientôt'
  return ''
}

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('') || '—'
}
function avatarColor(name: string) {
  const colors = ['#fff3cc', '#f3eee5', '#e9eef5', '#f4e9e8', '#eeeafa', '#e7f1f1']
  const index = [...name].reduce((total, char) => total + char.charCodeAt(0), 0) % colors.length
  return colors[index]
}
function displayStatus(status: string | null) {
  if (!status) return 'Non renseigné'
  const labels: Record<string, string> = { ACTIVE: 'Actif', INACTIVE: 'Inactif', LEAD: 'Prospect', PENDING: 'En attente' }
  if (labels[status.toUpperCase()]) return labels[status.toUpperCase()]
  return status.toLowerCase().split(/[_\s]+/).map((word) => word[0]?.toUpperCase() + word.slice(1)).join(' ')
}
function displayClientType(type: string | null) {
  if (type === 'Individual') return 'Particulier'
  if (type === 'Corporate') return 'Entreprise'
  return type || '—'
}
function displaySource(source: string | null) {
  if (!source) return 'Administration'
  const labels: Record<string, string> = { BACKOFFICE: 'Administration', WEBSITE: 'Site web' }
  return labels[source.toUpperCase()] || source
}
function clientSubtitle(client: ClientRecord) {
  const nationality = client.nationalityLanguage?.trim()
  if (nationality) return nationality
  const source = client.source?.trim()
  if (!source || ['BACKOFFICE', 'ADMINISTRATION'].includes(source.toUpperCase())) return ''
  return displaySource(source)
}
function statusClass(status: string | null) {
  switch ((status ?? '').toUpperCase()) {
    case 'ACTIVE': return 'status-active'
    case 'INACTIVE': return 'status-inactive'
    case 'LEAD': return 'status-lead'
    case 'PENDING': return 'status-pending'
    default: return 'status-neutral'
  }
}
function formatDate(value: string | null) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }).format(date)
}
function openCreate() {
  editingId.value = null
  Object.assign(form, blankForm())
  formError.value = ''
  modalOpen.value = true
}
function openModifier(client: ClientRecord) {
  editingId.value = client.id
  Object.assign(form, {
    name: client.name,
    phone: client.phone ?? '',
    email: client.email ?? '',
    clientType: client.clientType ?? '',
    nationalityLanguage: client.nationalityLanguage ?? '',
    driversLicenseNumber: client.driversLicenseNumber ?? '',
    idCardPassportNumber: client.idCardPassportNumber ?? '',
    licenseExpiryDate: client.licenseExpiryDate ? client.licenseExpiryDate.slice(0, 10) : '',
    source: client.source ?? '',
    clientStatus: client.clientStatus ?? '',
    notes: client.notes ?? '',
  })
  formError.value = ''
  modalOpen.value = true
}
function closeModal() {
  if (saving.value) return
  modalOpen.value = false
}
async function saveClient() {
  saving.value = true
  formError.value = ''
  const payload = { ...form, licenseExpiryDate: form.licenseExpiryDate || null }
  try {
    if (editingId.value) {
      await $fetch(`/api/clients/${editingId.value}`, { method: 'PUT', body: payload })
    } else {
      await $fetch('/api/clients', { method: 'POST', body: payload })
    }
    modalOpen.value = false
    await refresh()
  } catch (cause: unknown) {
    const requestError = cause as { data?: { statusMessage?: string }; statusMessage?: string }
    formError.value = requestError.data?.statusMessage || requestError.statusMessage || 'Impossible d’enregistrer ce client. Veuillez réessayer.'
  } finally {
    saving.value = false
  }
}
function openDeleteConfirmation(client: ClientRecord) {
  deleteClient.value = client
  deleteClientError.value = ''
}
function closeDeleteConfirmation() {
  if (deletingClient.value) return
  deleteClient.value = null
  deleteClientError.value = ''
}
async function confirmRemoveClient() {
  const client = deleteClient.value
  if (!client || deletingClient.value) return
  deletingClient.value = true
  deleteClientError.value = ''
  try {
    await $fetch(`/api/clients/${client.id}`, { method: 'DELETE' })
    deleteClient.value = null
    await refresh()
  } catch (cause: unknown) {
    const requestError = cause as { data?: { statusMessage?: string }; statusMessage?: string }
    deleteClientError.value = requestError.data?.statusMessage || requestError.statusMessage || 'Impossible de supprimer ce client. Veuillez réessayer.'
  } finally {
    deletingClient.value = false
  }
}
function openDocuments(client: ClientRecord) {
  documentsClientId.value = client.id
  documentsError.value = ''
}
function closeDocuments() {
  if (uploading.value) return
  documentsClientId.value = null
  documentsError.value = ''
}
async function uploadDocument(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file || !documentsClientId.value) return

  uploading.value = true
  documentsError.value = ''
  const body = new FormData()
  body.append('file', file)
  try {
    await $fetch(`/api/clients/${documentsClientId.value}/documents`, { method: 'POST', body })
    await refresh()
  } catch (cause: unknown) {
    const requestError = cause as { data?: { statusMessage?: string }; statusMessage?: string }
    documentsError.value = requestError.data?.statusMessage || requestError.statusMessage || 'Impossible d’envoyer ce fichier.'
  } finally {
    uploading.value = false
    input.value = ''
  }
}
function openDocumentDeleteConfirmation(document: ClientDocument) {
  deleteDocument.value = document
  deleteDocumentError.value = ''
}
function closeDocumentDeleteConfirmation() {
  if (deletingDocument.value) return
  deleteDocument.value = null
  deleteDocumentError.value = ''
}
async function confirmRemoveDocument() {
  const document = deleteDocument.value
  const clientId = documentsClientId.value
  if (!document || !clientId || deletingDocument.value) return
  deletingDocument.value = true
  deleteDocumentError.value = ''
  try {
    await $fetch(`/api/clients/${clientId}/documents/${document.id}`, { method: 'DELETE' })
    deleteDocument.value = null
    await refresh()
  } catch (cause: unknown) {
    const requestError = cause as { data?: { statusMessage?: string }; statusMessage?: string }
    deleteDocumentError.value = requestError.data?.statusMessage || requestError.statusMessage || 'Impossible de supprimer ce document.'
  } finally {
    deletingDocument.value = false
  }
}
function formatSize(size: number) {
  return size < 1024 * 1024
    ? `${Math.max(1, Math.round(size / 1024))} Ko`
    : `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 }).format(size / (1024 * 1024))} Mo`
}
</script>

<style scoped>
.modal-backdrop{position:fixed;inset:0;z-index:50;display:grid;place-items:center;overflow-y:auto;padding:24px;background:#1d2d2370;backdrop-filter:blur(3px)}.modal-card{width:min(100%,680px);max-height:min(90vh,850px);display:flex;flex-direction:column;overflow:hidden;border:1px solid #e6ece7;border-radius:12px;background:#fff;box-shadow:0 24px 80px #10231835}.modal-card>form{min-height:0;display:flex;flex-direction:column}.documents-modal{width:min(100%,540px)}.modal-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;padding:20px 22px;border-bottom:1px solid #edf0ed}.modal-head h2{margin:0 0 5px;color:#2e4035;font:700 17px Manrope,sans-serif}.modal-head p{margin:0;color:#86928a;font-size:11px;line-height:1.5}.modal-close{width:30px;height:30px;flex:none;border:1px solid #e7ece8;border-radius:7px;background:#fff;color:#748078;font-size:20px;line-height:1}.modal-close:hover{background:#f3f7f3}.modal-body{min-height:0;overflow-y:auto;padding:20px 22px}.modal-foot{display:flex;justify-content:flex-end;gap:8px;padding:14px 22px 18px;border-top:1px solid #edf0ed;background:#fff}.form-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:15px 13px}.form-field{min-width:0;display:grid;align-content:start;gap:6px}.form-field.full{grid-column:1/-1}.form-label{color:#56665c;font-size:11px;font-weight:600}.form-control{width:100%;min-height:37px;padding:8px 10px;border:1px solid #dfe7e1;border-radius:7px;outline:none;background:#fff;color:#34463a;font:inherit;font-size:12px;transition:border-color .15s,box-shadow .15s}.form-control:focus{border-color:#c28a00;box-shadow:0 0 0 3px #b7830018}.form-control::placeholder{color:#a2aca5}.notes-field{min-height:82px;resize:vertical}
.client-stats .stat-label{color:#89958d;font-size:9px;font-weight:700;letter-spacing:.7px}.stat-value{margin:12px 0 5px;color:#2b3c31;font:700 23px Manrope,sans-serif}.stat-meta{color:#929d96;font-size:10px}
.table-scroll{width:100%;overflow-x:auto}.data-table{width:100%;border-collapse:collapse;text-align:left;white-space:nowrap}.data-table th{height:38px;padding:0 12px;background:#fafbfa;color:#87938b;border-top:1px solid #f0f2f0;border-bottom:1px solid #edf0ed;font-size:9px;font-weight:700;letter-spacing:.55px}.data-table td{height:54px;padding:7px 12px;border-bottom:1px solid #f0f2f0;color:#526158;font-size:11px}.data-table tbody tr:last-child td{border-bottom:0}.data-table th:first-child,.data-table td:first-child{padding-left:17px}.data-table th:last-child,.data-table td:last-child{width:112px;padding-right:15px}.status-pill{display:inline-flex;align-items:center;min-height:21px;padding:0 8px;border-radius:20px;background:#f1f3f2;color:#748078;font-size:10px;font-weight:600}.status-active{background:#fff3cc;color:#a87500}.status-inactive{background:#f1f2f1;color:#77827b}.status-lead{background:#fff5e6;color:#a8752a}.status-pending{background:#eef3fa;color:#58759c}.status-neutral{background:#f1f3f2;color:#748078}
.icon-btn{width:29px;height:29px;display:grid;place-items:center;border:1px solid transparent;border-radius:6px;background:transparent;color:#77857c}.icon-btn:hover{border-color:#e5ebe6;background:#f6f9f6;color:#a87500}.icon-btn svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.page-heading-row{display:flex;align-items:flex-end;justify-content:space-between;gap:18px}.page-heading-row .page-title{margin-top:8px}.add-client{margin-bottom:3px}.add-client svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}.client-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:13px;margin:25px 0 22px}.stat-card{padding:16px 18px;min-height:107px}.stat-top{display:flex;align-items:center;justify-content:space-between}.stat-icon{width:26px;height:26px;border-radius:7px;background:#f1f3f2;color:#77857c;display:grid;place-items:center}.stat-icon.green{background:#fff3cc;color:#b78300}.stat-icon.amber{background:#fff5e6;color:#bc812d}.stat-icon svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}.directory-panel{overflow:hidden}.directory-toolbar{padding:18px 19px;display:flex;align-items:center;justify-content:space-between;gap:18px}.directory-toolbar h2{font:700 15px Manrope,sans-serif;margin:0 0 4px;letter-spacing:-.2px}.directory-toolbar p{font-size:11px;color:#8b9690;margin:0}.table-tools{display:flex;align-items:center;gap:8px}.search-box,.filter-select{height:34px;border:1px solid #e8ece9;border-radius:7px;background:#fff;display:flex;align-items:center}.search-box{gap:7px;padding:0 9px;width:196px}.search-box svg{width:14px;height:14px;flex:none;fill:none;stroke:#9aa49e;stroke-width:1.7;stroke-linecap:round}.search-box input{width:100%;border:0;outline:0;font-size:12px;color:#37463d;background:transparent}.search-box input::placeholder{color:#abb4ae}.filter-select{position:relative;width:116px}.filter-select select{width:100%;height:100%;appearance:none;border:0;outline:0;background:transparent;padding:0 25px 0 10px;color:#66746b;font-size:11px;cursor:pointer}.filter-select svg{position:absolute;right:8px;width:12px;height:12px;fill:none;stroke:#8b968f;stroke-width:1.8;pointer-events:none}.stat-top .stat-label{letter-spacing:.7px}.stat-value{line-height:1}.client-cell{display:flex;align-items:center;gap:9px}.client-avatar{width:30px;height:30px;border-radius:9px;display:grid;place-items:center;color:#8c6800;font-size:11px;font-weight:700}.client-name,.contact-cell{display:grid;gap:4px}.client-name strong{font-size:12px;font-weight:600;color:#2d3c33}.client-name small,.contact-cell small{font-size:11px;color:#9aa49e}.contact-cell span{font-size:12px;color:#59685f}.row-actions{display:flex;justify-content:flex-end;gap:2px}.delete-icon:hover{background:#fff0ee;color:#b74338}.table-footer{border-top:1px solid #f0f2f0;padding:12px 15px;display:flex;justify-content:space-between;align-items:center;color:#919b95;font-size:11px}.table-footer strong{color:#5b6a60;font-weight:600}.footer-note{display:flex;align-items:center;gap:6px}.footer-dot{width:6px;height:6px;border-radius:50%;background:#d49a00}.loading-state{height:220px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;color:#87938b;font-size:13px}.loading-state img{width:min(190px,55vw);height:auto;object-fit:contain;animation:logo-pulse 1.1s ease-in-out infinite alternate}@keyframes logo-pulse{from{opacity:.48;transform:scale(.97)}to{opacity:1;transform:scale(1)}}.spinner,.button-spinner{width:15px;height:15px;border:2px solid #f4dfad;border-top-color:#b78300;border-radius:50%;animation:spin .7s linear infinite}.button-spinner{width:12px;height:12px;border-color:#ffffff70;border-top-color:#fff}@keyframes spin{to{transform:rotate(360deg)}}.load-error{display:flex;align-items:flex-start;gap:13px;padding:36px 28px;color:#46564c}.error-symbol{width:30px;height:30px;display:grid;place-items:center;border-radius:50%;background:#fff0ee;color:#b74338;font-weight:700}.load-error strong{font-size:14px}.load-error p{font-size:12px;color:#87938b;margin:6px 0 13px}.load-error .secondary-btn{font-size:12px;padding:8px 11px}.empty-state{padding:42px 20px}.empty-state h3{font-size:15px}.empty-state p{font-size:12px}.empty-state .primary-btn{font-size:12px;padding:9px 12px}.required{color:#bf5146}.notes-field{resize:vertical;min-height:80px}.inline-error{margin-bottom:16px}.has-error{margin-top:0}.modal-foot .primary-btn{min-width:117px}.modal-foot button:disabled{opacity:.65;cursor:wait}.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}@media(max-width:800px){.directory-toolbar{align-items:flex-start;flex-direction:column}.table-tools{width:100%}.search-box{flex:1}.client-stats{gap:8px}.stat-card{padding:14px}.stat-meta{font-size:10px}}@media(max-width:560px){.page-heading-row{align-items:flex-start;flex-direction:column}.add-client{align-self:stretch}.client-stats{grid-template-columns:1fr 1fr}.client-stats .stat-card:last-child{grid-column:1/-1}.directory-toolbar{padding:15px}.table-tools{align-items:stretch;flex-direction:column}.filter-select{width:100%;height:34px}.search-box{width:100%;height:36px}.data-table th,.data-table td{padding:0 10px}.modal-backdrop{padding:9px}.modal-head,.modal-body{padding-left:17px;padding-right:17px}.modal-foot{padding:12px 17px 17px}}
.documents-modal{width:min(100%,540px)}.upload-panel{display:flex;align-items:center;gap:11px;padding:13px;border:1px dashed #ead69e;border-radius:9px;background:#f9fbf9}.upload-symbol{width:34px;height:34px;flex:none;display:grid;place-items:center;border-radius:9px;background:#fff3cc;color:#a87500}.upload-symbol svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}.upload-copy{flex:1;display:grid;gap:4px}.upload-copy strong{font-size:12px;color:#36473c}.upload-copy small{font-size:11px;color:#87938b}.upload-panel .secondary-btn{font-size:12px;padding:8px 10px}.dark-spinner{border-color:#f4dfad;border-top-color:#b78300}.document-list{margin-top:20px}.document-list-title{display:flex;justify-content:space-between;color:#8a968e;font-size:11px;font-weight:700;letter-spacing:.8px;margin:0 1px 8px}.document-list-title span{color:#8c6800}.document-row{display:flex;align-items:center;gap:10px;min-height:54px;border-bottom:1px solid #eef1ee}.document-row:last-child{border-bottom:0}.file-type-icon{width:30px;height:32px;display:grid;place-items:center;border-radius:7px;background:#fff7e3;color:#8c6800;font-size:10px;font-weight:700}.document-copy{flex:1;min-width:0;display:grid;gap:4px}.document-copy a{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#315d43;font-size:12px;font-weight:600}.document-copy a:hover{text-decoration:underline}.document-copy small{font-size:11px;color:#909b94}.documents-empty{display:grid;justify-items:center;gap:7px;padding:26px 0 18px}.documents-empty .empty-icon{margin:0}.documents-empty strong{font-size:12px;color:#5a685f}.documents-empty small{font-size:11px;color:#929d96}.storage-note{margin:15px 0 0;padding:10px 11px;border-radius:7px;background:#f5f7f5;color:#78857c;font-size:11px;line-height:1.55}.storage-note strong{color:#536b59}.upload-panel button:disabled{opacity:.65;cursor:wait}
.confirmation-modal{width:min(100%,460px)}.confirmation-message{margin:0;color:#66736a;font-size:13px;line-height:1.65}.confirmation-message strong{color:#34463a}.danger-btn{min-height:36px;display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:0 13px;border:1px solid #b74338;border-radius:7px;background:#b74338;color:#fff;font:inherit;font-size:12px;font-weight:600;cursor:pointer}.danger-btn:hover:not(:disabled){background:#a63830}.danger-btn:disabled{opacity:.65;cursor:wait}.modal-close:disabled{opacity:.55;cursor:wait}
.table-footer{gap:12px;flex-wrap:wrap}.pagination{display:flex;align-items:center;justify-content:center;gap:10px;color:#738077;font-size:11px}.pagination-btn{min-height:29px;padding:0 9px;border:1px solid #dfe7e1;border-radius:6px;background:#fff;color:#53645a;font-size:11px}.pagination-btn:hover:not(:disabled){background:#f5f8f5}.pagination-btn:disabled{opacity:.5;cursor:not-allowed}
.client-stats{grid-template-columns:repeat(4,minmax(0,1fr))}.stat-card-button{width:100%;border:1px solid #e9eeea;color:inherit;text-align:left;font:inherit;cursor:pointer}.stat-card-button:hover,.stat-card-button.selected{border-color:#d6b34e;box-shadow:0 3px 12px #b7830018}.stat-card-button .stat-value,.stat-card-button .stat-meta{display:block}.stat-icon.red{background:#fff0ee;color:#b74338}.status-active{background:#e8f4ea;color:#287a3f}.status-lead{background:#fff5e6;color:#a8752a}.license-expiry{display:flex;align-items:center;gap:7px}.license-expired{color:#b74338;font-weight:600}.license-soon{color:#b36a00;font-weight:600}.license-badge{padding:3px 6px;border-radius:20px;background:#f1f3f2;color:#66736a;font-size:10px;font-weight:600}.license-expired .license-badge{background:#fff0ee;color:#b74338}.license-soon .license-badge{background:#fff3df;color:#a85d00}.company-tag{display:inline-flex;align-items:center;gap:5px;padding:4px 7px;border-radius:6px;background:#eef3fa;color:#496b91;font-size:11px;font-weight:600}.company-tag svg{width:13px;height:13px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}.sort-button{padding:5px 0;border:0;background:transparent;color:inherit;font:inherit;font-size:inherit;font-weight:inherit;letter-spacing:inherit;cursor:pointer}.sort-button:hover{color:#a87500}.table-scroll{max-height:70vh;overflow:auto}.data-table th{position:sticky;top:0;z-index:1}.page-size-control{display:flex;align-items:center;gap:6px;color:#738077;font-size:11px}.page-size-control select{height:29px;padding:0 6px;border:1px solid #dfe7e1;border-radius:6px;background:#fff;color:#53645a;font:inherit}.client-stats .stat-label{font-size:10px}@media(max-width:1000px){.client-stats{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:560px){.client-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.client-stats .stat-card:last-child{grid-column:auto}.table-footer{justify-content:flex-start}.footer-note{margin-left:auto}}
.client-row{cursor:pointer}.client-row:hover td{background:#fbfcf9}.client-row:focus-visible{outline:2px solid #c28a00;outline-offset:-2px}.details-modal{width:min(100%,620px)}.client-details-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:17px;margin:0}.client-details-grid>div{min-width:0}.client-details-grid dt{margin-bottom:5px;color:#87938b;font-size:11px}.client-details-grid dd{margin:0;color:#34463a;font-size:13px;overflow-wrap:anywhere}.client-details-grid dd.license-expired,.client-details-grid dd .license-expired{color:#b74338}.detail-notes{grid-column:1/-1}.detail-notes dd{white-space:pre-wrap}@media(max-width:560px){.client-details-grid{grid-template-columns:1fr}.detail-notes{grid-column:auto}}
@media(max-width:1100px){.directory-toolbar{align-items:flex-start;flex-direction:column}.table-tools{width:100%;flex-wrap:wrap}.search-box{flex:1;min-width:180px}}
</style>
