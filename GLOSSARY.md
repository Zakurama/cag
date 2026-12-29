# Centr'All Games

The board-game association of École Centrale de Lille: it lends games from its catalogue to
borrowers and reminds them to bring the games back.

Code, comments and data names are English. Everything shown to visitors, borrowers and members
(pages, admin labels, emails) is French: the _UI_ line gives the French wording to use.
**Bureau** and **Passe-partout** are domain names: they stay French everywhere.

## Language

### Catalogue

**Game**:
A board game title in the association's catalogue.
_UI_: Jeu · _Avoid_: Jeux (in code), item, product

**Copy**:
One physical box of a **Game**; a **Game** can have several.
_UI_: Exemplaire · _Avoid_: unit, instance

**Available copy**:
A **Copy** that is not part of an open **Loan**.
_UI_: Disponible (Emprunté when none is left) · _Avoid_: free game, in stock

**Game category**:
A family a **Game** belongs to (strategy, party...); a **Game** has one or more.
_UI_: Catégorie de jeu · _Avoid_: genre, tag, type

**Deposit**:
The amount in euros a **Borrower** leaves while borrowing a **Game**.
_UI_: Caution · _Avoid_: caution (in code), guarantee, fee

**Storage location**:
The shelf or cupboard where a **Game** is kept. Only **Members** see it.
_UI_: Emplacement · _Avoid_: shelf, place

**Notes**:
What a **Member** should know about a **Game**'s boxes: condition, missing pieces. Only
**Members** see them.
_UI_: Remarques · _Avoid_: comments, description

### Lending

**Loan**:
The record of one or more **Games** lent to a **Borrower** until a **Return date**.
_UI_: Emprunt · _Avoid_: borrow (as a noun), emprunt (in code), rental, booking

**Borrower**:
The person a **Loan** is made to; not necessarily a **Member**.
_UI_: Emprunteur · _Avoid_: client, customer, user

**Return date**:
The day the **Borrower** has to bring the **Games** of a **Loan** back.
_UI_: Date de retour · _Avoid_: due date, deadline, dateRetour

**Return**:
Closing a **Loan** when its **Games** come back; their **Copies** become available again.
_UI_: Rendre · _Avoid_: checkout, check-in

**Loan history**:
The archive of returned **Loans**; it is never edited.
_UI_: Historique d'emprunts · _Avoid_: log, past borrows

**Reminder**:
An email about a **Loan**: to the **Borrower** the day before the **Return date**, and to the
**Member** who recorded it the day after.
_UI_: Rappel · _Avoid_: notification, alert

### People

**Member**:
A person with an account on the site who records **Loans**; either **Bureau** or
**Passe-partout**. A **Guest** is not a Member.
_UI_: Utilisateur · _Avoid_: admin (for every member), staff

**Bureau**:
A **Member** of the association's board, who manages the catalogue and the accounts.
_UI_: Bureau · _Avoid_: admin, board

**Passe-partout**:
A **Member** who can record **Loans** but not change the catalogue or the accounts.
_UI_: Passe-partout · _Avoid_: keyholder, basic user

**Guest**:
A person with an account who is not a **Member**: sees only what an anonymous visitor sees, until
the **Bureau** gives them another role. Everyone who signs in through **CLA** starts as one.
_UI_: Invité · _Avoid_: basic user, visitor (someone without an account)

**CLA**:
The parent association, whose site vouches for people's identity (OpenID Connect).
_UI_: CLA · _Avoid_: SSO, provider (in the UI)
