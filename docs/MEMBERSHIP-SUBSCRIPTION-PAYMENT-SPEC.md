# SPORTS ONE — Membership, Subscription Store, Purchase Dashboard & Payment Management

**Status:** Approved product scope; implementation to be staged  
**Initial market:** Australia (AUD, Australian consumer and tax review)  
**Platforms:** Responsive web, Android and iOS  
**Scope rule:** All modules below are approved for delivery. A prototype, schema or catalogue is not a production payment service.

## 1. Product goals and principles

Provide one central commercial platform for individual users, families, athletes, coaches, clubs, academies, associations and event organisers. Support recurring subscriptions, organisation memberships and one-time purchases with a shared order, payment and entitlement model.

- Free discovery and essential safety information remain accessible.
- Keep all sports and adaptive/inclusive pathways eligible for equivalent product consideration.
- Separate account roles, organisation memberships, subscription status and feature entitlements.
- Make price, billing interval, trial, renewal, cancellation and refund conditions clear before checkout.
- Protect junior users through verified guardian permissions and age-appropriate purchase controls.
- Never activate paid access from a client-only success message; verify payment server-side.
- Keep Australia as the initial Discover Sports market. Do not expand active country discovery before the Australian scope is reviewed and accepted.

## 2. Customer segments and account models

Support Fan/Supporter, Amateur Athlete, Professional Athlete, Coach/Trainer, Club, Academy, Association/Governing Body, Event Organiser, Analyst/Scout and Parent/Family. A SPORTS ONE ID may hold multiple approved roles. A role is not itself a paid plan, and buying a plan must not silently grant an organisation role or administrative permission.

## 3. Plans and product families

### Individual plans
- **Free:** account/profile, sports discovery, public club and event information, basic calendar, favourites and basic notifications.
- **SPORTS ONE PLUS:** advanced available statistics, personalised dashboard, advanced filters, configurable alerts, detailed calendar, eligible premium editorial content and ad-free experience where offered.
- **SPORTS ONE PRO:** athlete performance history, advanced analytics where reliable data exists, training/development tracking, reports, export and coach collaboration.
- **SPORTS ONE FAMILY:** family-linked memberships, guardian controls, junior profiles, shared eligible benefits and renewal management.

### Professional and organisation plans
- **SPORTS ONE COACH:** athlete and squad management, training programs, scheduling, attendance, progress reports, resource library, session booking and guardian-safe communication.
- **SPORTS ONE CLUB:** verified club profile, public page, teams/squads, member directory, registration, renewal, announcements, calendar, attendance and basic reports.
- **SPORTS ONE ORGANISATION:** multi-branch / multi-club management, seats, role-based administrators, organisation-wide registrations, reporting, exports and integrations where supported.

Plan feature lists must be driven by a versioned catalogue and entitlement keys, not hard-coded assumptions. Organisation and Coach prices may be quote-based. Plan names and feature availability are product decisions; no feature should imply that an external data feed or integration exists when it does not.

## 4. Pricing and offers

Support configurable monthly, annual, custom-term and one-time prices; AUD first, with future currency/market configuration. Proposed A$9.99/month and A$99.99/year for PLUS and A$19.99/month and A$199.99/year for PRO are research hypotheses only, not approved prices. FAMILY, COACH, CLUB and ORGANISATION prices require market and cost validation.

Required pricing controls: effective dates, GST/tax display, introductory offers, free-trial eligibility, coupons, fixed/percentage discounts, gift plans, family seats, organisation seat limits, add-on pricing, grandfathered existing prices, upgrade/downgrade proration rules and clear renewal-price disclosure. Do not silently change a subscriber's agreed price.

## 5. Store catalogue and one-time products

Store categories: Membership Plans; Premium Subscriptions; Athlete Tools; Coach Tools; Club/Organisation Plans; Family Memberships; Training Programs; Video Analysis; Coaching Sessions; Event/Tournament Passes; Premium Reports; Digital Certificates; Premium Content; Merchandise and Tickets (when supported).

Product detail must show title, description, intended customer, included entitlements, price/currency, one-time or recurring status, billing interval, eligibility, trial terms, renewal/cancellation terms, refund policy and terms.

One-time purchases may include event tickets, tournament entries, premium match reports, video-analysis credits, training programs, coaching sessions, digital certificates, learning resources, premium content and merchandise. Each item requires a fulfilment state, entitlement scope, expiry (if any), refund rule and order history.

## 6. Purchase Dashboard

Navigation: Overview; My Subscriptions; My Memberships; My Purchases; Payment History; Payment Methods; Invoices & Receipts; Benefits/Credits; Family; Organisation Billing; Help & Support.

Overview shows current plan, status, next renewal, recent transactions, active memberships, available credits and key notices.

My Subscriptions shows active, trial, pending, past-due, paused (if supported), cancelled and expired records, billing interval, renewal date/price, payment status and permitted actions.

My Memberships shows individual, family, club and organisation memberships, member number, organisation, validity, status and secure digital card.

My Purchases shows one-time orders, event passes, programs, sessions, downloads and fulfilment status.

Payment History shows transaction reference, date, amount, currency, tax, status, provider reference and receipt/invoice. Do not expose full payment credentials.

## 7. Subscription lifecycle and self-service

Support eligible start/trial, renewal, upgrade, downgrade, interval change, cancellation, eligible resume, restore purchases, payment-method update, failed-payment retry and clear renewal information. State transitions must be server-authoritative and idempotent.

Lifecycle: select plan → review full price/terms → explicit consent → provider checkout → verified server notification/API response → order and subscription records → entitlement grant → receipt/confirmation → renewal or cancellation/expiry handling. Handle pending authentication, delayed provider callbacks, duplicate webhooks, chargebacks, refunds and grace periods explicitly. Cancellation must explain whether access continues to the paid-through date.

## 8. Payments, invoices and refunds

Use approved provider-hosted checkout or compliant SDKs. Candidate providers are to be evaluated, not presumed selected. Native digital goods/subscriptions must follow current Apple App Store and Google Play Billing rules where applicable; web checkout and physical goods/event services may have different rules. Verify current platform policies before launch.

Payment methods: supported cards and Australian methods via selected providers; Apple/Google billing where required; organisation invoices/purchase orders only after approval. Store provider tokens/references only as permitted. Never store raw card number, CVV or authentication secrets.

Statuses: created, pending, processing, succeeded, failed, declined, cancelled, refunded, partially_refunded, disputed and requires_action. Refunds require eligibility, approval rules, provider execution, status tracking, receipt and corresponding entitlement adjustment. Separate club fees collected for a club from SPORTS ONE subscription revenue. Third-party payouts require recipient verification, settlement/reconciliation, fee, dispute and tax design.

## 9. Digital membership cards, family and gifts

Digital card may show display name, membership type, membership number/secure identifier, organisation, validity and status, with a revocable QR/verification token. Public QR data must not reveal sensitive personal information.

Gift flow: buyer purchases eligible gift, recipient invitation/redemption, activation/expiry rules, duplicate prevention and audit. Family flow: verified family administrator, guardian-child link, member seats, consent, parent-approved purchases, age-aware privacy, member removal/transfer rules and individual account security. Do not permit a junior to bypass guardian controls by changing account type.

## 10. Club and organisation billing

Support organisation billing contact, plan/seat limits, extra seats, multiple admins, annual invoice, approved purchase order, tax invoice, renewal, member fee collection (if separately contracted), billing history, usage report, cancellation and account reinstatement. Organisation administrators may manage only their own verified organisation and authorised billing scopes. Club membership revenue, event ticket proceeds and SPORTS ONE subscription revenue must be separate ledger concepts.

## 11. Admin and finance portal

Roles: Super Admin, Product/Catalogue Admin, Finance Admin, Membership Manager, Customer Support, Organisation Admin and Read-only Auditor. Enforce least privilege and separation of duties.

Catalogue: create/edit/archive products, versions, categories, prices, currencies, eligibility, entitlements and market availability. Subscription: search and inspect lifecycle, renewals, failures and cancellation; only authorised support actions. Finance: transaction search, reconciliation, refund review, dispute status, tax/invoice exports and provider settlement. Support: user-visible case references and audited resolution. Every sensitive action records actor, scope, timestamp, reason and before/after state.

## 12. Entitlement engine

Entitlement grants can originate from free account, subscription, club/organisation membership, one-time purchase, event pass, gift, promotion or an explicitly authorised support grant. Model grants separately from payment status. Keys are granular (e.g. `analytics.advanced`, `club.members.manage`, `event.pass.access`) and may have scope, quantity, starts_at, expires_at and revocation.

Suggested records: products, product_versions, plans, plan_features, prices, orders, order_items, subscriptions, subscription_items, payment_transactions, provider_customer_refs, invoices, refunds, entitlements, membership_records, family_groups, family_members, coupons, coupon_redemptions, gift_memberships, usage_records, webhook_events and audit_logs. Include immutable provider event IDs, idempotency keys and correlation IDs. Never grant entitlements from unverified client payloads.

## 13. Notifications and support

Notify for purchase confirmation, activation, trial ending, upcoming renewal, successful/failed renewal, cancellation, expiry, refund and dispute updates. Let users control non-essential marketing. Billing notices must meet applicable legal/provider requirements.

Support cases: purchase not visible, activation delay, declined/duplicate payment, refund, cancellation, restore purchase, wrong plan, membership card, family/guardian and organisation billing. Track case ID, related order/provider reference, status and resolution.

## 14. Security, privacy and compliance

Require server-side verification, webhook signature validation, replay protection, idempotency, encrypted transport/storage, restricted financial access, audit logs, fraud/rate controls, consent records, privacy/retention rules, secure account recovery and incident handling. Review Australian Consumer Law, Privacy Act obligations as applicable, GST/invoicing, payment-provider terms, chargeback handling, and App Store / Play policies with qualified advisers before launch. Health, biometric, child and video data must not be repurposed for billing or marketing without a lawful, explicit basis and appropriate safeguards.

## 15. Smart Hybrid Auto-Update

Static catalogue copy remains stable until versioned changes. Refresh only affected subscription, payment and entitlement components after verified provider events or conditional API checks. Use ETag/conditional refresh where available, visibility-aware polling, online/offline handling, clear pending/last-updated states and no whole-page reload. Pause/slow background polling when hidden. Do not connect this module to uncontracted or undocumented provider endpoints.

## 16. Analytics and reconciliation

Track conversion, active subscribers, renewal/churn, failed payments, refund/dispute rates, average revenue per paying account, product sales and organisation growth. Financial reports must separate gross sales, GST/taxes, provider fees, refunds, chargebacks, payouts and net revenue. Reconcile internal ledger against provider settlement records; analytics are not the accounting ledger.

## 17. UI screen inventory

Membership landing; plan comparison; store/category; product detail; checkout; pending/success/failure; Purchase Dashboard; subscription detail; membership list/card; payment methods; transaction history; invoice/receipt; refund request/status; family management; organisation billing; support centre; admin catalogue; admin plans/prices; admin subscriptions; admin transactions/refunds; reconciliation and audit views.

## 18. Acceptance criteria

- Plans and products are versioned and prices/terms visible before checkout.
- All payment channels are approved for the product type and platform.
- Server verification and signed webhooks are tested, including duplicate/out-of-order events.
- Orders, subscription status and entitlements remain consistent across web/iOS/Android.
- Cancellation, renewal, upgrade/downgrade, failed payment, refund and dispute paths are tested.
- Receipts, tax invoices and provider reconciliation are correct.
- Family/guardian and organisation scopes are enforced.
- Admin permissions, separation of duties and audit history are tested.
- Offline, pending, delayed callback and provider outage states are clear.
- Security, accessibility, privacy, consumer-law and platform-policy reviews are signed off.

## 19. Delivery phases and gates

1. Product catalogue, plan/feature matrix, screen prototype and pricing research.
2. Data model, entitlement service, order ledger and provider selection/contracts.
3. Web checkout and verified payment lifecycle; then applicable Apple/Google billing.
4. Purchase Dashboard, subscription self-service, invoices, refunds and support.
5. One-time Store products and fulfilment.
6. Coach, Club, Organisation, Family, gift, seat and billing workflows.
7. Admin, reconciliation, analytics, security/compliance review and launch.

Before real payments, require approved products/prices, provider account and credentials, API/data contracts, verified webhooks, tax/legal review, refund/cancellation terms, support runbooks and platform-policy approval. Until then, clearly labelled mock/test data only; no real checkout, recurring billing or paid entitlement claims.
