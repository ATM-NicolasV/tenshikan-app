import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { MODELES } from './modeles'

const STORAGE_KEY = 'club-manager-state-v2'
const SAISON = '2025-2026'

const uid = () => Math.random().toString(36).slice(2, 10)
const now = () => Date.now()
const today = () => new Date().toISOString().slice(0, 10)

const hash = (s) => {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h.toString(16).padStart(8, '0')
}
const nextSaison = (saison) => {
  const [a] = saison.split('-')
  return `${Number(a) + 1}-${Number(a) + 2}`
}

function seed() {
  const m1 = uid(), m2 = uid(), m3 = uid(), m4 = uid()
  const in90 = new Date(Date.now() + 90 * 864e5).toISOString().slice(0, 10)
  const in20 = new Date(Date.now() + 20 * 864e5).toISOString().slice(0, 10)
  const past = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10)
  return {
    settings: {
      clubName: 'AS Exemple', saison: SAISON, modeleId: 'multisports',
      cotisation: 120, tarifLicence: 65,
      categories: ['U9', 'U11', 'U13', 'U15', 'U17', 'U19', 'Séniors', 'Vétérans', 'Loisirs'],
      sections: ['Équipe 1', 'Équipe 2', 'Loisir', 'Compétition'],
      typesLicence: ['Loisir', 'Compétition', 'École de sport', 'Entraîneur', 'Dirigeant'],
      certificatRequis: true, certificatLabel: 'Certificat médical',
    },
    members: [
      { id: m1, prenom: 'Léa', nom: 'Martin', email: 'lea.martin@mail.fr', tel: '06 12 34 56 78', dateNaissance: '2009-04-12', categorie: 'U17', section: 'Équipe 1', statut: 'actif', createdAt: now() },
      { id: m2, prenom: 'Hugo', nom: 'Bernard', email: 'hugo.bernard@mail.fr', tel: '06 23 45 67 89', dateNaissance: '1998-09-03', categorie: 'Séniors', section: 'Équipe 1', statut: 'actif', createdAt: now() },
      { id: m3, prenom: 'Emma', nom: 'Petit', email: 'emma.petit@mail.fr', tel: '07 45 67 89 01', dateNaissance: '2012-11-25', categorie: 'U13', section: 'École de rugby', statut: 'actif', createdAt: now() },
      { id: m4, prenom: 'Louis', nom: 'Durand', email: 'louis.durand@mail.fr', tel: '07 56 78 90 12', dateNaissance: '2005-02-18', categorie: 'U19', section: 'Équipe 2', statut: 'inactif', createdAt: now() },
    ],
    licences: [
      { id: uid(), memberId: m1, saison: SAISON, type: 'Compétition', statut: 'validee', numero: 'LIC-2025-0001', dateDemande: past, dateValidation: past },
      { id: uid(), memberId: m2, saison: SAISON, type: 'Loisir', statut: 'demandee', numero: '', dateDemande: past, dateValidation: null },
      { id: uid(), memberId: m3, saison: SAISON, type: 'École de sport', statut: 'brouillon', numero: '', dateDemande: today(), dateValidation: null },
      { id: uid(), memberId: m4, saison: SAISON, type: 'Compétition', statut: 'validee', numero: 'LIC-2025-0004', dateDemande: past, dateValidation: past },
    ],
    paiements: [
      { id: uid(), memberId: m1, libelle: 'Cotisation saison', montant: 120, type: 'cotisation', methode: 'CB', date: past, statut: 'paye' },
      { id: uid(), memberId: m2, libelle: 'Cotisation saison', montant: 120, type: 'cotisation', methode: 'Virement', date: past, statut: 'paye' },
      { id: uid(), memberId: m3, libelle: 'Cotisation saison', montant: 120, type: 'cotisation', methode: '', date: today(), statut: 'en_attente' },
      { id: uid(), memberId: m2, libelle: 'Licence fédérale', montant: 65, type: 'licence', methode: '', date: today(), statut: 'en_attente' },
    ],
    certificats: [
      { id: uid(), memberId: m1, dateVisite: past, dateExpiration: in90, medecin: 'Dr Moreau', niveau: 'PPS' },
      { id: uid(), memberId: m2, dateVisite: past, dateExpiration: in20, medecin: 'Dr Moreau', niveau: 'PPS' },
      { id: uid(), memberId: m4, dateVisite: past, dateExpiration: past, medecin: 'Dr Fabre', niveau: 'PPS' },
    ],
    news: [
      { id: uid(), titre: 'Bienvenue sur la saison 2025-2026 !', contenu: "Les entraînements reprennent le 1er septembre. Pensez à déposer votre certificat médical et à régler votre cotisation.", date: now(), auteur: 'Bureau', pinned: true },
      { id: uid(), titre: 'Match de gala samedi', contenu: "Rendez-vous samedi 15h au stade municipal contre les équipes voisines. Buvette tenue par les parents.", date: now() - 2 * 864e5, auteur: 'Bureau', pinned: false },
    ],
    channels: [
      { id: 'general', nom: 'Général' },
      { id: 'equipe1', nom: 'Équipe 1' },
      { id: 'bureau', nom: 'Bureau' },
    ],
    messages: {
      general: [
        { id: uid(), auteur: 'Bureau', texte: 'Bienvenue dans le chat du club !', ts: now() - 36e5 },
      ],
      equipe1: [],
      bureau: [],
    },
    notifications: [
      { id: uid(), titre: 'Licence à valider', message: 'La licence de Hugo Bernard est en attente de validation.', date: now() - 72e5, lu: false, type: 'licence', memberId: null },
      { id: uid(), titre: 'Paiement en attente', message: 'Cotisation d’Emma Petit : 120 € en attente.', date: now() - 48e5, lu: false, type: 'paiement', memberId: null },
      { id: uid(), titre: 'Bienvenue !', message: 'Votre espace adhérent est prêt : consultez votre licence et vos paiements.', date: now() - 24e5, lu: false, type: 'info', memberId: m1 },
    ],
    users: [
      { id: uid(), email: 'bureau@club.fr', pass: hash('admin'), role: 'admin', memberId: null, actif: true, createdAt: now() },
      { id: uid(), email: 'lea.martin@mail.fr', pass: hash('demo'), role: 'adherent', memberId: m1, actif: true, createdAt: now() },
      { id: uid(), email: 'hugo.bernard@mail.fr', pass: hash('demo'), role: 'adherent', memberId: m2, actif: true, createdAt: now() },
      { id: uid(), email: 'emma.petit@mail.fr', pass: hash('demo'), role: 'adherent', memberId: m3, actif: true, createdAt: now() },
      { id: uid(), email: 'louis.durand@mail.fr', pass: hash('demo'), role: 'adherent', memberId: m4, actif: true, createdAt: now() },
    ],
    session: null,
    modelesPerso: [],
    ficheCounter: 5,
  }
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
    const old = localStorage.getItem('club-manager-state-v1')
    if (old) {
      const s = JSON.parse(old)
      const base = seed()
      return { ...base, ...s, settings: { ...base.settings, ...s.settings }, modelesPerso: s.modelesPerso || [], session: null, users: base.users }
    }
    const s = JSON.parse(raw)
    return { ...s, settings: { ...seed().settings, ...s.settings }, modelesPerso: s.modelesPerso || [] }
  } catch { /* données corrompues : on repart du jeu de démo */ }
  return seed()
}

const StoreCtx = createContext(null)
export const useStore = () => useContext(StoreCtx)

export function StoreProvider({ children }) {
  const [state, setState] = useState(load)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  const api = useMemo(() => {
    const patch = (fn) => setState((s) => fn(structuredClone(s)))
    const notify = (s, titre, message, type, memberId = null) => {
      s.notifications.unshift({ id: uid(), titre, message, type, memberId, date: now(), lu: false })
    }

    return {
      // ---- auth ----
      login: (email, pass) => {
        let res = { ok: false, erreur: 'Identifiants incorrects.' }
        setState((s) => {
          const u = s.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase())
          if (!u || u.pass !== hash(pass) || !u.actif) return s
          res = { ok: true }
          return { ...structuredClone(s), session: u.id }
        })
        return res
      },
      logout: () => patch((s) => ((s.session = null), s)),

      // ---- gestion utilisateurs & rôles (admin) ----
      createUser: ({ email, pass, role, memberId = null }) => patch((s) => {
        if (s.users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) return s
        s.users.push({ id: uid(), email: email.trim(), pass: hash(pass), role, memberId, actif: true, createdAt: now() })
        notify(s, 'Nouveau compte', `Le compte ${email} (${role}) a été créé.`, 'info')
        return s
      }),
      setUserRole: (id, role) => patch((s) => {
        const u = s.users.find((u) => u.id === id)
        if (u) u.role = role
        return s
      }),
      setUserActif: (id, actif) => patch((s) => {
        const u = s.users.find((u) => u.id === id)
        if (u) u.actif = actif
        if (!actif && s.session === id) s.session = null
        return s
      }),
      resetUserPass: (id, pass) => patch((s) => {
        const u = s.users.find((u) => u.id === id)
        if (u) u.pass = hash(pass)
        return s
      }),
      deleteUser: (id) => patch((s) => {
        s.users = s.users.filter((u) => u.id !== id)
        if (s.session === id) s.session = null
        return s
      }),
      createAccountForMember: (memberId) => patch((s) => {
        const m = s.members.find((m) => m.id === memberId)
        if (!m || !m.email || s.users.some((u) => u.email.toLowerCase() === m.email.toLowerCase())) return s
        s.users.push({ id: uid(), email: m.email, pass: hash('demo'), role: 'adherent', memberId, actif: true, createdAt: now() })
        notify(s, 'Compte adhérent créé', `Un compte a été créé pour ${m.prenom} ${m.nom} (mot de passe initial : demo).`, 'info')
        return s
      }),

      // ---- modèles & configuration ----
      applyModele: (id) => patch((s) => {
        const mo = MODELES.find((m) => m.id === id) || s.modelesPerso.find((m) => m.id === id)
        if (!mo) return s
        s.settings = {
          ...s.settings, modeleId: id,
          categories: [...mo.categories], sections: [...mo.sections], typesLicence: [...mo.typesLicence],
          cotisation: mo.cotisation, tarifLicence: mo.tarifLicence,
          certificatRequis: mo.certificatRequis, certificatLabel: mo.certificatLabel,
        }
        notify(s, 'Modèle appliqué ⚙️', `Modèle « ${mo.nom} » : catégories, sections, types de licences et tarifs mis à jour. Les adhérents existants sont conservés.`, 'info')
        return s
      }),
      saveModelePerso: (m) => patch((s) => {
        if (!m.nom?.trim()) return s
        s.modelesPerso.push({ ...m, id: 'perso-' + uid(), nom: m.nom.trim() })
        notify(s, 'Modèle personnalisé créé', `Le modèle « ${m.nom.trim()} » est disponible dans la galerie.`, 'info')
        return s
      }),
      deleteModelePerso: (id) => patch((s) => {
        s.modelesPerso = s.modelesPerso.filter((m) => m.id !== id)
        if (s.settings.modeleId === id) s.settings.modeleId = 'multisports'
        return s
      }),
      updateSettings: (p) => patch((s) => {
        s.settings = { ...s.settings, ...p }
        return s
      }),
      setSettingList: (key, list) => patch((s) => {
        s.settings[key] = list
        return s
      }),

      // ---- notifications ----
      notify: (titre, message, type = 'info', memberId = null) => patch((s) => (notify(s, titre, message, type, memberId), s)),
      markNotifRead: (id) => patch((s) => {
        const n = s.notifications.find((n) => n.id === id)
        if (n) n.lu = true
        return s
      }),
      markAllNotifRead: () => patch((s) => (s.notifications.forEach((n) => (n.lu = true)), s)),
      clearNotifs: () => patch((s) => ((s.notifications = []), s)),

      // ---- adhérents ----
      addMember: (m) => patch((s) => {
        s.members.unshift({ ...m, id: uid(), statut: 'actif', createdAt: now() })
        return s
      }),
      updateMember: (id, m) => patch((s) => {
        s.members = s.members.map((x) => (x.id === id ? { ...x, ...m } : x))
        return s
      }),
      deleteMember: (id) => patch((s) => {
        s.members = s.members.filter((x) => x.id !== id)
        s.licences = s.licences.filter((x) => x.memberId !== id)
        s.paiements = s.paiements.filter((x) => x.memberId !== id)
        s.certificats = s.certificats.filter((x) => x.memberId !== id)
        s.users = s.users.filter((u) => u.memberId !== id)
        return s
      }),

      // ---- licences (admin) ----
      addLicence: (l) => patch((s) => {
        s.licences.unshift({ id: uid(), ...l })
        notify(s, 'Licence enregistrée', `Licence ${l.type} enregistrée pour la saison ${l.saison}.`, 'licence', l.memberId)
        return s
      }),
      setLicenceStatut: (id, statut) => patch((s) => {
        const l = s.licences.find((x) => x.id === id)
        if (!l) return s
        l.statut = statut
        if (statut === 'validee' && !l.numero) l.numero = `LIC-${s.settings.saison.slice(0, 4)}-${String(s.ficheCounter++).padStart(4, '0')}`
        if (statut === 'validee') l.dateValidation = today()
        const m = s.members.find((m) => m.id === l.memberId)
        notify(s, statut === 'validee' ? 'Licence validée ✅' : 'Licence mise à jour',
          `Licence de ${m ? m.prenom + ' ' + m.nom : 'adhérent'} : ${statut}.`, 'licence', l.memberId)
        return s
      }),

      // ---- paiements ----
      addPaiement: (p) => patch((s) => {
        s.paiements.unshift({ id: uid(), ...p })
        return s
      }),
      setPaiementStatut: (id, statut) => patch((s) => {
        const p = s.paiements.find((x) => x.id === id)
        if (!p) return s
        p.statut = statut
        if (statut === 'paye' && !p.methode) p.methode = 'Espèces'
        const m = s.members.find((m) => m.id === p.memberId)
        notify(s, statut === 'paye' ? 'Paiement encaissé 💳' : 'Paiement annulé',
          `${p.libelle} — ${m ? m.prenom + ' ' + m.nom : 'adhérent'} : ${statut.replace('_', ' ')}.`, 'paiement', p.memberId)
        return s
      }),
      declarePaiement: (memberId, { montant, methode, libelle }) => patch((s) => {
        s.paiements.unshift({ id: uid(), memberId, libelle: libelle || 'Paiement déclaré par l’adhérent', montant: Number(montant), type: 'autre', methode, date: today(), statut: 'en_attente' })
        notify(s, 'Paiement déclaré', `Un paiement de ${montant} € (${methode}) attend votre encaissement.`, 'paiement', null)
        return s
      }),

      // ---- certificats ----
      addCertificat: (c) => patch((s) => {
        s.certificats = s.certificats.filter((x) => x.memberId !== c.memberId)
        s.certificats.unshift({ id: uid(), ...c })
        const m = s.members.find((m) => m.id === c.memberId)
        notify(s, 'Certificat médical déposé', `Certificat de ${m ? m.prenom + ' ' + m.nom : 'adhérent'} valable jusqu’au ${c.dateExpiration}.`, 'certificat', c.memberId)
        return s
      }),

      // ---- réinscription ----
      reinscrire: (memberId) => patch((s) => {
        const m = s.members.find((m) => m.id === memberId)
        if (!m) return s
        const saison = nextSaison(s.settings.saison)
        if (s.licences.some((l) => l.memberId === memberId && l.saison === saison)) return s
        s.licences.unshift({ id: uid(), memberId, saison, type: 'Compétition', statut: 'brouillon', numero: '', dateDemande: today(), dateValidation: null })
        s.paiements.unshift({ id: uid(), memberId, libelle: `Cotisation saison ${saison}`, montant: s.settings.cotisation, type: 'cotisation', methode: '', date: today(), statut: 'en_attente' })
        s.paiements.unshift({ id: uid(), memberId, libelle: `Licence saison ${saison}`, montant: s.settings.tarifLicence, type: 'licence', methode: '', date: today(), statut: 'en_attente' })
        notify(s, 'Demande de réinscription 📝', `${m.prenom} ${m.nom} souhaite se réinscrire pour la saison ${saison}. Licence et paiements créés.`, 'licence', null)
        notify(s, 'Réinscription envoyée', `Votre dossier pour la saison ${saison} a été transmis au bureau.`, 'licence', memberId)
        return s
      }),

      // ---- news / chat ----
      addNews: (n) => patch((s) => {
        s.news.unshift({ id: uid(), date: now(), ...n })
        notify(s, 'Nouvelle actualité', n.titre, 'news')
        return s
      }),
      deleteNews: (id) => patch((s) => ((s.news = s.news.filter((x) => x.id !== id)), s)),

      sendMessage: (channelId, texte) => patch((s) => {
        if (!s.messages[channelId]) s.messages[channelId] = []
        const me = s.users.find((u) => u.id === s.session)
        const m = me?.memberId ? s.members.find((m) => m.id === me.memberId) : null
        s.messages[channelId].push({ id: uid(), auteur: m ? `${m.prenom} ${m.nom}` : 'Bureau', texte, ts: now() })
        return s
      }),

      resetDemo: () => setState(seed()),
      exportJson: () => JSON.stringify(state, null, 2),
    }
  }, [state])

  const derived = useMemo(() => {
    const { members, licences, paiements, certificats, users, session } = state
    const nameOf = (id) => {
      const m = members.find((m) => m.id === id)
      return m ? `${m.prenom} ${m.nom}` : '—'
    }
    const memberOf = (id) => members.find((m) => m.id === id)
    const todayStr = today()
    const expireIn = (d) => Math.ceil((new Date(d) - new Date(todayStr)) / 864e5)
    const certOf = (memberId) => certificats.find((c) => c.memberId === memberId) || null
    const certStatut = (memberId) => {
      const c = certOf(memberId)
      if (!c) return 'absent'
      const d = expireIn(c.dateExpiration)
      if (d < 0) return 'expire'
      if (d <= 30) return 'bientot'
      return 'valide'
    }
    const solde = (memberId) =>
      paiements.filter((p) => p.memberId === memberId && p.statut === 'paye')
        .reduce((a, p) => a + p.montant, 0)
    const impaye = (memberId) =>
      paiements.filter((p) => p.memberId === memberId && p.statut === 'en_attente')
        .reduce((a, p) => a + p.montant, 0)

    const currentUser = users.find((u) => u.id === session) || null
    const isAdmin = currentUser?.role === 'admin'
    const myMemberId = currentUser?.memberId || null
    const myMember = myMemberId ? memberOf(myMemberId) : null
    const displayName = currentUser
      ? (myMember ? `${myMember.prenom} ${myMember.nom}` : 'Bureau')
      : ''

    return {
      nameOf, memberOf, certOf, certStatut, expireIn, solde, impaye,
      todayStr, expireCertifs: expireIn,
      currentUser, isAdmin, myMemberId, myMember, displayName,
      nextSaison,
    }
  }, [state])

  const value = useMemo(() => ({ ...state, ...api, ...derived }), [state, api, derived])
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>
}
