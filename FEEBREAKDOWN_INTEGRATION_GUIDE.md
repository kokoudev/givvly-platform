# 🎯 Guide d'Intégration - FeeBreakdown Component

## Résumé
Le composant `FeeBreakdown` affiche automatiquement les frais avant la transaction. Il est **prêt à être utilisé** dans vos formulaires de don et retrait.

---

## 1. Comment Utiliser FeeBreakdown

### Importer le composant
```tsx
import { FeeBreakdown } from '@/components/FeeBreakdown'
```

### Props du composant
```tsx
interface FeeBreakdownProps {
  amount: number           // Montant en FCFA
  isPremium?: boolean     // Statut premium utilisateur (default: false)
  isDonation?: boolean    // Type de transaction (default: true)
}
```

---

## 2. Exemple dans un Formulaire de Don

```tsx
import { useState } from 'react'
import { FeeBreakdown } from '@/components/FeeBreakdown'

export function DonationForm() {
  const [amount, setAmount] = useState(0)
  const user = useAuth().user // Récupérer l'utilisateur actuel

  return (
    <form onSubmit={handleSubmit}>
      <div className="space-y-4">
        {/* Champ de saisie */}
        <div>
          <label>Montant du don (FCFA)</label>
          <input
            type="number"
            min="100"
            value={amount}
            onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
            placeholder="Entrez un montant"
            className="w-full px-4 py-2 border rounded-lg"
          />
        </div>

        {/* Affichage des frais - À AJOUTER */}
        {amount > 0 && (
          <FeeBreakdown 
            amount={amount}
            isPremium={user.isPremium}
            isDonation={true}
          />
        )}

        {/* Bouton */}
        <button 
          type="submit"
          className="w-full bg-blue-600 text-white py-2 rounded-lg"
        >
          Confirmer le don
        </button>
      </div>
    </form>
  )
}
```

---

## 3. Exemple dans un Formulaire de Retrait

```tsx
import { useState } from 'react'
import { FeeBreakdown } from '@/components/FeeBreakdown'

export function WithdrawalForm() {
  const [amount, setAmount] = useState(0)
  const user = useAuth().user // Récupérer l'utilisateur actuel
  const availableFunds = 50000 // À récupérer depuis l'API

  return (
    <form onSubmit={handleSubmit}>
      <div className="space-y-4">
        {/* Montant disponible */}
        <div className="bg-blue-50 p-3 rounded-lg">
          <p className="text-sm text-gray-600">
            Montant disponible: <strong>{availableFunds.toLocaleString()} FCFA</strong>
          </p>
        </div>

        {/* Champ de saisie */}
        <div>
          <label>Montant à retirer (FCFA)</label>
          <input
            type="number"
            min="1000"
            max={availableFunds}
            value={amount}
            onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
            placeholder="Entrez un montant"
            className="w-full px-4 py-2 border rounded-lg"
          />
        </div>

        {/* Affichage des frais - À AJOUTER */}
        {amount > 0 && (
          <FeeBreakdown 
            amount={amount}
            isPremium={user.isPremium}
            isDonation={false}  {/* Important: isDonation = false */}
          />
        )}

        {/* Bouton */}
        <button 
          type="submit"
          className="w-full bg-green-600 text-white py-2 rounded-lg"
        >
          Demander le retrait
        </button>
      </div>
    </form>
  )
}
```

---

## 4. Intégration dans votre Page Existante

### Avant (Sans FeeBreakdown)
```tsx
function DonateForm() {
  return (
    <form>
      <input type="number" placeholder="Montant..." />
      <button type="submit">Donner</button>
    </form>
  )
}
```

### Après (Avec FeeBreakdown)
```tsx
import { FeeBreakdown } from '@/components/FeeBreakdown'

function DonateForm() {
  const [amount, setAmount] = useState(0)
  const user = useAuth().user

  return (
    <form>
      <input 
        type="number" 
        placeholder="Montant..."
        value={amount}
        onChange={(e) => setAmount(parseFloat(e.target.value))}
      />
      
      {/* AJOUTER CES 3 LIGNES */}
      {amount > 0 && (
        <FeeBreakdown amount={amount} isPremium={user.isPremium} isDonation={true} />
      )}

      <button type="submit">Donner</button>
    </form>
  )
}
```

---

## 5. Affichage des Frais dans la Confirmation

Après la soumission, montrer au utilisateur:

```tsx
function DonationConfirmation({ donation }) {
  return (
    <div className="bg-green-50 p-6 rounded-lg">
      <h2 className="text-2xl font-bold text-green-600 mb-4">
        ✓ Don validé!
      </h2>
      
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span>Montant saisi:</span>
          <span className="font-semibold">{donation.amount} FCFA</span>
        </div>
        
        <div className="flex justify-between text-red-600">
          <span>Frais plateforme:</span>
          <span>-{donation.platformFee} FCFA</span>
        </div>
        
        <div className="border-t pt-2 flex justify-between font-bold text-green-600">
          <span>Montant versé à la campagne:</span>
          <span>+{donation.netAmount} FCFA</span>
        </div>
      </div>

      <p className="text-xs text-gray-500 mt-4">
        Numéro de transaction: {donation.id}
      </p>
    </div>
  )
}
```

---

## 6. Pages Où Ajouter FeeBreakdown

### Page de Don
- [ ] `pages/CampaignDetail` → Formulaire de don
- [ ] `pages/DonationForm` → Formulaire de don
- [ ] `components/DonationModal` → Modal de don

### Page de Retrait
- [ ] `pages/WithdrawalForm` → Formulaire de retrait
- [ ] `components/WithdrawalModal` → Modal de retrait

### Page Publique
- [ ] `pages/FeesPage` → Déjà créé ✓

---

## 7. Test du Composant

### Test unitaire
```tsx
import { render, screen } from '@testing-library/react'
import { FeeBreakdown } from '@/components/FeeBreakdown'

describe('FeeBreakdown', () => {
  it('should calculate donation fees correctly', () => {
    render(
      <FeeBreakdown amount={10000} isPremium={false} isDonation={true} />
    )
    
    // Vérifier que les frais sont affichés
    expect(screen.getByText('-400 FCFA')).toBeInTheDocument() // 200 + 200
    expect(screen.getByText('+9600 FCFA')).toBeInTheDocument()
  })

  it('should calculate withdrawal fees correctly', () => {
    render(
      <FeeBreakdown amount={50000} isPremium={false} isDonation={false} />
    )
    
    // Vérifier les frais de retrait
    expect(screen.getByText('-2600 FCFA')).toBeInTheDocument() // 100 + 2500
    expect(screen.getByText('+47400 FCFA')).toBeInTheDocument()
  })

  it('should apply premium discount', () => {
    render(
      <FeeBreakdown amount={10000} isPremium={true} isDonation={true} />
    )
    
    // Frais réduits pour premium
    expect(screen.getByText('-300 FCFA')).toBeInTheDocument() // 200 + 100
    expect(screen.getByText('+9700 FCFA')).toBeInTheDocument()
  })
})
```

### Test manuel
1. Aller sur page de don
2. Entrer 1000 FCFA
3. Vérifier: Frais = 200 + 20 = 220 FCFA
4. Vérifier: Net = 780 FCFA
5. Cliquer "Comment ça marche?" pour voir détails

---

## 8. Personnalisation du Styling

Si vous voulez changer les couleurs:

```tsx
// Option 1: Modifier directement le component
// Fichier: src/components/FeeBreakdown.tsx
// Changer: 'bg-blue-50' → 'bg-green-50'

// Option 2: Ajouter une prop pour la couleur
interface FeeBreakdownProps {
  amount: number
  isPremium?: boolean
  isDonation?: boolean
  bgColor?: string  // Ajout
}

// Utilisation:
<FeeBreakdown 
  amount={amount}
  isPremium={isPremium}
  isDonation={true}
  bgColor="bg-green-50"  // Personnalisé
/>
```

---

## 9. Intégration avec API

### Backend retourne les frais:
```json
{
  "donation": {
    "id": "123",
    "amount": 10000,
    "platformFee": 400,
    "netAmount": 9600,
    "paymentStatus": "COMPLETED"
  }
}
```

### Frontend affiche:
```tsx
function ShowDonation({ donation }) {
  return (
    <FeeBreakdown 
      amount={donation.amount}
      isPremium={user.isPremium}
      isDonation={true}
    />
  )
}
```

---

## 10. Questions Fréquentes

### Q: Où placer le FeeBreakdown?
**R:** Juste avant le bouton de soumission, pour que l'utilisateur voit les frais avant de cliquer.

### Q: Peut-on désactiver le détail des frais?
**R:** Le bouton "Comment ça marche?" le cache par défaut. L'utilisateur peut l'ouvrir.

### Q: Les frais changent-ils en temps réel?
**R:** Oui! Quand l'utilisateur change le montant, les frais se recalculent automatiquement.

### Q: Faut-il l'utiliser avant chaque don?
**R:** Oui, c'est recommandé pour transparence maximale.

### Q: Est-ce responsive?
**R:** Oui, fonctionne sur mobile, tablet et desktop.

---

## ✅ Checklist d'Implémentation

- [ ] Importer FeeBreakdown dans vos pages
- [ ] Ajouter dans formulaire de don
- [ ] Ajouter dans formulaire de retrait
- [ ] Tester les calculs (donation & retrait)
- [ ] Tester avec utilisateur standard
- [ ] Tester avec utilisateur premium
- [ ] Vérifier responsive design
- [ ] Tester le détail des frais (popup)
- [ ] Vérifier l'intégration API
- [ ] Tester en production

---

## 📞 Support

Si le composant ne fonctionne pas:
1. Vérifier que l'utilisateur est correctement chargé
2. Vérifier que amount > 0
3. Vérifier que isPremium est correct
4. Vérifier la console pour erreurs
5. Contacter: dev@givvly.com

---

**✅ Prêt à utiliser!**

Date: Janvier 2025
Version: 1.0
