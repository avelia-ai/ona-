/* Onaé English storefront layer — FR remains the default. */
(function () {
  'use strict';
  var isEnglish = /^\/en(?:\/|$)/.test(location.pathname);
  if (!isEnglish) return;

  var DICT = {
    "Accueil":"Home","Produits":"Products","Nos produits":"Our products","Nos soins":"Our skincare",
    "Soins visage":"Face care","Soins yeux":"Eye care","Soins cheveux":"Hair care","Nos gammes":"Our collections",
    "Coffrets & Duos":"Gift Sets & Duos","Coffrets & duos":"Gift Sets & Duos","Bar à routines":"Build a Routine",
    "Diagnostic":"Skin & Hair Quiz","Homme":"Men","Onaé Homme":"Onaé Men","Journal":"Journal",
    "La Maison":"Our Brand","Programme de fidélité":"Rewards Programme","Faire mon diagnostic":"Take the Quiz",
    "Un soin, un actif, un besoin…":"A product, an ingredient or a concern…","Rechercher un soin":"Search products",
    "Aucun soin ne correspond à":"No products found for","Essayez":"Try","Bestsellers":"Bestsellers",
    "Coups de cœur":"Customer Favourites","Nouveau":"New","Notre histoire":"Our Story",
    "Nos engagements":"Our Commitments","Nos ingrédients":"Our Ingredients","Contact":"Contact","Commande confirmée":"Order confirmed","Impossible de charger votre commande":"Unable to load your order","Merci pour":"Thank you for","Paiement annulé":"Payment cancelled","Retour au panier":"Back to bag","Votre commande a bien été enregistrée. Un e-mail de confirmation vous sera envoyé prochainement.":"Your order has been confirmed. A confirmation email will be sent shortly.","Votre paiement a été annulé. Votre panier a été conservé — vous pouvez reprendre votre commande quand vous le souhaitez.":"Your payment was cancelled. Your bag has been saved — you can resume your order whenever you are ready.","Adresse e-mail":"Email address","Téléphone (facultatif)":"Phone (optional)","Vos coordonnées":"Your details","Livraison":"Delivery","Confirmation":"Confirmation",
    "FAQ":"FAQ","Questions fréquentes":"Frequently Asked Questions","Livraison & retours":"Delivery & Returns",
    "Suivi de commande":"Track Your Order","Mon compte":"My Account","Compte":"Account","Panier":"Bag",
    "Votre panier":"Your Shopping Bag","Continuer mes achats":"Continue Shopping","Votre panier est vide":"Your bag is empty",
    "Ajouter au panier":"Add to Bag","J'ajoute au panier":"Add to Bag","Acheter maintenant":"Buy Now",
    "Passer au paiement":"Proceed to Checkout","Paiement sécurisé":"Secure Payment","Paiement":"Payment",
    "Confirmation de commande":"Order Confirmation","Récapitulatif de commande":"Order Summary",
    "Code promo":"Promo Code","Appliquer":"Apply","Sous-total":"Subtotal","Livraison":"Shipping",
    "Total":"Total","Quantité":"Quantity","Supprimer":"Remove","Continuer":"Continue",
    "Choisissez votre formule":"Choose your Set","Choisissez votre rituel":"Choose your Routine",
    "Solo":"Single","Duo":"Duo","Rituel":"Routine","Routine":"Routine",
    "Le plus populaire":"Most Popular","Meilleure offre":"Best Value","Économisez":"Save",
    "Ses bienfaits":"The Benefits","Vos bénéfices":"Your Benefits","Ce que votre peau va ressentir.":"What Your Skin Will Feel.",
    "Ce que vos cheveux vont ressentir.":"What Your Hair Will Feel.","Ce que votre regard va ressentir.":"What Your Eyes Will Feel.",
    "Description":"Description","Bienfaits":"Benefits","Ingrédients clés":"Key Ingredients",
    "Composition (INCI)":"Full Ingredients (INCI)","Conseils d'utilisation":"How to Use",
    "Questions fréquentes":"Frequently Asked Questions","En stock — expédition sous 24h":"In Stock — Ships Within 24 Hours",
    "En stock — expédition sous 24 h":"In Stock — Ships Within 24 Hours","Expédition":"Dispatch",
    "Livraison offerte en France et en Europe":"Free Delivery in France & Europe",
    "Livraison offerte en France & Europe":"Free Delivery in France & Europe",
    "30 jours pour changer d’avis":"30-Day Returns","30 jours pour changer d'avis":"30-Day Returns",
    "Marque élaborée en France":"Brand Developed in France","élaborée en France":"Developed in France",
    "Vegan":"Vegan","& cruelty-free":"& Cruelty-Free","volontaires · test d'usage":"Volunteers · User Test",
    "Offerts avec votre commande":"Free Gifts With Your Order","Offert avec votre commande":"Free With Your Order",
    "Bombe de bain":"Bath Bomb","Guide Beauté":"Beauty Guide","Vos cadeaux Onaé":"Your Onaé Gifts",
    "Le soin ciblé":"Targeted Care","Face au burn-out cutané":"For Skin Under Stress",
    "Lire la suite":"Read More","Réduire":"Show Less","Lire l'article":"Read Article",
    "Nos conseils du Journal":"From the Onaé Journal","Nos conseils pour ce soin":"Tips for This Product",
    "Le Journal Onaé":"The Onaé Journal","Voir tous les articles":"View All Articles",
    "Voir tous les soins":"View All Products","Découvrir":"Discover","En savoir plus":"Learn More",
    "Je découvre":"Discover","Je veux voir":"Explore","Voir le produit":"View Product",
    "Ajouter":"Add","Fermer":"Close","Rechercher":"Search","Valider":"Confirm",
    "Prénom":"First Name","Nom":"Last Name","Adresse e-mail":"Email Address","E-mail":"Email",
    "Téléphone":"Phone","Adresse":"Address","Code postal":"Postcode","Ville":"City",
    "Pays":"Country","Votre message":"Your Message","Envoyer":"Send",
    "Votre commande":"Your Order","Suivre ma commande":"Track My Order",
    "Connectez-vous":"Sign In","Créer un compte":"Create an Account","Mot de passe":"Password",
    "Mot de passe oublié ?":"Forgot Password?","Se connecter":"Sign In","S'inscrire":"Sign Up",
    "Déconnexion":"Sign Out","Mon espace":"My Account","Mes commandes":"My Orders",
    "Fidélité":"Rewards","Mes éclats":"My Points","Conditions générales de vente":"Terms & Conditions",
    "Mentions légales":"Legal Notice","Politique de confidentialité":"Privacy Policy",
    "Retours":"Returns","Délai de livraison":"Delivery Time","En savoir davantage":"Find Out More",
    "Naturel":"Natural","Naturelle":"Natural","Peau":"Skin","Cheveux":"Hair","Visage":"Face",
    "Regard":"Eyes","Soin":"Care","Sérum":"Serum","Crème":"Cream","Brume":"Mist",
    "Huile":"Oil","Masque":"Mask","Shampoing":"Shampoo","Après-shampoing":"Conditioner",
    "Peptides":"Peptides","Acide hyaluronique":"Hyaluronic Acid","Vitamine C":"Vitamin C",
    "Routine visage":"Face Routine","Routine cheveux":"Hair Routine","Tous les soins":"All Products",
    "Aide":"Help","La marque":"The Brand","Actualités":"News","En rupture de stock":"Out of Stock",
    "Chargement…":"Loading…","Chargement...":"Loading...","Aucun résultat":"No Results",
    "Retour":"Back","Suivant":"Next","Précédent":"Previous","Voir plus":"See More",
    "Voir moins":"See Less","Date":"Date","Référence":"Reference","Statut":"Status",
    "Merci pour votre commande !":"Thank You for Your Order!",
    "Votre commande a bien été enregistrée.":"Your order has been received.",
    "Paiement refusé":"Payment declined","Une erreur est survenue.":"Something went wrong.",
    "En attente":"Pending","Validé":"Confirmed","Annulé":"Cancelled",
    "France":"France","Allemagne":"Germany","Autriche":"Austria","Belgique":"Belgium",
    "Bulgarie":"Bulgaria","Chypre":"Cyprus","Croatie":"Croatia","Danemark":"Denmark",
    "Espagne":"Spain","Estonie":"Estonia","États-Unis":"United States","Finlande":"Finland",
    "Grèce":"Greece","Hong Kong":"Hong Kong","Hongrie":"Hungary","Irlande":"Ireland",
    "Royaume-Uni":"United Kingdom","Italie":"Italy","Lettonie":"Latvia","Lituanie":"Lithuania",
    "Luxembourg":"Luxembourg","Malte":"Malta","Monaco":"Monaco","Norvège":"Norway",
    "Pays-Bas":"Netherlands","Pologne":"Poland","Portugal":"Portugal",
    "République tchèque":"Czech Republic","Roumanie":"Romania","Slovaquie":"Slovakia",
    "Slovénie":"Slovenia","Suède":"Sweden","Suisse":"Switzerland",
    "Nettoyer":"Cleanse","Appliquer":"Apply","Masser":"Massage","Finaliser":"Finish",
    "Matin et/ou soir":"Morning and/or evening","Matin":"Morning","Soir":"Evening",
    "Peau sensible":"Sensitive skin","Tous types de peaux":"All skin types",
    "Peaux sensibles":"Sensitive skin","En savoir plus":"Learn More"
  };

  Object.assign(DICT, {
    "Dernière étape":"Final step",
    "Votre rituel":"Your ritual","vous attend":"is waiting for you",
    "Quelques informations, et nous préparons votre colis avec le plus grand soin.":"Just a few details, and we will carefully prepare your parcel.",
    "Paiement express":"Express checkout","ou poursuivez ci-dessous":"or continue below",
    "France & Europe":"France & Europe","Chiffré de bout en bout":"End-to-end encrypted",
    "Préparée avec soin et expédiée sous 24 h ouvrées. Livraison en 2 à 3 jours ouvrés en France, 5 à 10 jours ouvrés dans le reste de l'Europe.":"Carefully prepared and dispatched within 24 business hours. Delivery takes 2–3 business days in France and 5–10 business days elsewhere in Europe.",
    "Un cadeau glissé dans votre colis":"A gift in your parcel",
    "Votre Bombe de bain Menthe & Eucalyptus esprit SPA, offerte.":"Your complimentary Mint & Eucalyptus spa bath bomb.",
    "Payer":"Pay now","Paiement chiffré":"Encrypted payment","et sécurisé":"and secure",
    "Expédition sous 24 h":"Dispatch within 24 hours",
    "Marque élaborée en France":"Brand developed in France",
    "Paiement traité par Stripe : vos coordonnées bancaires ne transitent jamais par nos serveurs.":"Payments are processed by Stripe. Your card details never pass through our servers.",
    "En validant votre commande, vous acceptez nos":"By placing your order, you agree to our",
    "conditions générales de vente":"Terms and Conditions",
    "Votre peau est en burn-out ?":"Is your skin feeling burnt out?",
    "Rendez-lui son équilibre.":"Restore its balance.",
    "Merci pour":"Thank you for","votre ":"your ","confiance":"trust",
    "Commande":"Order","Statut":"Status","E-mail":"Email",
    "Sous-total":"Subtotal","Livraison":"Delivery","Offerte":"Free",
    "Adresse de livraison":"Shipping address","Que se passe-t-il":"What happens",
    "ensuite ?":"next?","Confirmation par e-mail":"Email confirmation",
    "Un récapitulatif de votre commande vous est envoyé à l'adresse renseignée lors du paiement.":"An order summary will be sent to the email address provided at checkout.",
    "Préparation de votre colis":"Preparing your parcel",
    "Notre équipe prépare et contrôle votre commande dans les 24 h (jours ouvrés).":"Our team prepares and checks your order within 24 business hours.",
    "Expédition & suivi":"Dispatch & tracking",
    "Vous recevez un e-mail avec votre numéro de suivi dès que votre colis est confié au transporteur.":"You will receive an email with your tracking number as soon as your parcel is handed to the carrier.",
    "Découvrir nos gammes":"Explore our collections","Suivre ma commande":"Track your order"
  });
  Object.assign(DICT, {
    "Soins":"Care","Gammes":"Collections","Carte cadeau":"Gift Card","Presse & partenariats":"Press & Partnerships",
    "Sélection Onaé":"The Onaé Edit","Produit non ouvert, retour remboursé":"Unopened products can be returned for a refund",
    "Expédiée en 24 h":"Dispatched within 24 hours","Élaborée en France":"Developed in France",
    "Nos soins essentiels pour sauver votre peau du Burn-Out":"Essential care to help skin recover from burnout",
    "Explorer nos gammes":"Explore our collections","La preuve":"The proof","Des méthodes.":"A methodical approach.",
    "Photos de cliente":"Customer photo","résultat personnel, variable selon les peaux":"individual results may vary by skin type",
    "Résultat personnel, variable selon les peaux":"Individual results may vary by skin type",
    "Notre conviction":"Our belief","Stress, pollution, nuits courtes… votre peau est en burn-out.":"Stress, pollution and short nights… your skin is feeling burnt out.",
    "SÉRUM SIGNATURE":"SIGNATURE SERUM","AUX PEPTIDES":"WITH PEPTIDES",
    "ont vu leur peau s'améliorer après 3 semaines":"reported an improvement in their skin after 3 weeks",
    "Là où Onaé intervient":"Where Onaé steps in","Nous accompagnons les peaux en burn-out.":"We care for skin under stress.",
    "Nous les aidons à retrouver leur équilibre.":"We help it regain its balance.",
    "Stress, pollution, manque de sommeil et agressions du quotidien mettent la peau à rude épreuve.":"Stress, pollution, lack of sleep and everyday aggressors all take their toll on skin.",
    "Nos soins ciblés aident à préserver son équilibre, son confort et son éclat.":"Our targeted skincare helps maintain skin balance, comfort and radiance.",
    "Les cheveux, eux aussi, méritent des gestes adaptés à leurs besoins.":"Hair deserves care tailored to its own needs, too.",
    "Je découvre le sérum":"Discover the serum","Guide Beauté offert":"Complimentary Beauty Guide",
    "Pour aller plus loin, le rituel complet.":"Take it further with the complete ritual.",
    "Le rituel peau en burn-out":"The skin recovery ritual","La beauté en 3 gestes.":"Beauty in three steps.",
    "Les 3 gestes, réunis.":"All three steps, together.",
    "Le sérum lisse, la crème raffermit, le contour défatigue le regard.":"The serum smooths, the cream firms, and the eye treatment refreshes the look.",
    "Pensés pour agir ensemble, ils offrent à votre peau ce qu'aucun soin seul ne peut lui donner : un visage reposé, en entier.":"Designed to work together, they give your skin what no single product can: a refreshed-looking face, from top to bottom.",
    "Rituel signature":"Signature ritual","sur le rituel":"off the ritual",
    "Le sérum":"The serum","La crème":"The cream","Le contour des yeux":"The eye treatment",
    "constatent une peau améliorée":"reported improved-looking skin","constatent un regard amélioré":"reported an improved-looking eye area",
    "Rides atténuées, peau repulpée, teint ravivé.":"Wrinkles appear softened, skin looks plumper and the complexion brighter.",
    "Les actifs scellés, une peau plus ferme et éclatante.":"Nourishing actives support firmer, more radiant-looking skin.",
    "Pattes d'oie atténuées, regard défatigué.":"Crow's feet appear softened and the eye area looks refreshed.",
    "Vous économisez":"You save","Bombe de bain offerte":"Complimentary bath bomb",
    "J'adopte le rituel":"Choose this ritual","Découvrir la routine":"Explore the routine",
    "Un soin seul traite une zone.":"One product treats one area.",
    "Le rituel prend soin de tout votre visage.":"The ritual cares for your whole face.",
    "Tests d'usage menés sur chaque soin, 50 volontaires par soin, auto-évaluation après 2 mois d'utilisation.":"User tests conducted on each product, with 50 volunteers per product, based on self-assessment after 2 months of use.",
    "Les résultats peuvent varier d'une personne à l'autre.":"Results may vary from person to person.",
    "Face au burn-out cutané, un soin pour chaque besoin.":"For skin under stress, a product for every need.",
    "Le teint s'éteint, le regard se creuse, les cheveux perdent leur éclat.":"Complexion loses radiance, the eye area looks tired and hair loses its shine.",
    "Choisissez par où commencer.":"Choose where to begin.",
    "Le teint":"Complexion","Le regard":"The eye area","Les cheveux":"Hair",
    "Sérums et crèmes pour un teint qui retrouve son éclat et une peau visiblement repulpée.":"Serums and creams to revive radiance and give skin a plumper-looking appearance.",
    "Cernes, poches, ridules : un contour de l'œil qui paraît enfin reposé.":"Dark circles, puffiness and fine lines: an eye area that looks more rested.",
    "Du cuir chevelu aux longueurs, des cheveux qui retrouvent force et brillance.":"From scalp to lengths, care that helps hair look stronger and shinier.",
    "Derrière Onaé, une peau qui a dit stop.":"Behind Onaé is a story of skin that needed a reset.",
    "Et pourtant, moi aussi, j'ai eu la peau en burn-out.":"And yet I too have experienced skin under stress.",
    "Face à la multitude de produits et aux routines compliquées, j'ai créé les soins que j'aurais voulu trouver : ciblés, avec des gestes simples, pour prendre soin de la peau sans la surcharger.":"Faced with too many products and complicated routines, I created the targeted care I wanted to find: simple steps that care for skin without overloading it.",
    "Prendre soin de soi n'est pas un luxe.":"Taking care of yourself is not a luxury.",
    "C'est la première chose que l'on mérite.":"It is one of the first things we deserve.",
    "Fondateur d'Onaé":"Founder of Onaé","Créateur de contenu santé":"Health content creator",
    "personnes qui suivent ses conseils santé":"people follow his health advice",
    "Composées pour vous":"Created for you","Nos routines éclat & équilibre phares":"Our signature radiance & balance routines",
    "Choisissez l'objectif de votre peau : nous avons composé pour vous le trio de soins qui l'atteint.":"Choose your skin goal: we have created a three-step routine to help you get there.",
    "Matin & soir":"Morning & evening","Éclat immédiat":"Instant radiance",
    "Pour réveiller un teint terne : la peau retrouve sa lumière dès le matin.":"For dull-looking skin: help bring back a fresh glow from the morning on.",
    "Étape 1":"Step 1","Étape 2":"Step 2","Étape 3":"Step 3",
    "Routine Anti-âge":"Anti-Ageing Routine","La routine":"The routine",
    "Je veux voir la routine":"View the routine","Hydratation":"Hydration","Confort 24 h":"24-hour comfort",
    "Une hydratation en couches, du plus léger au plus riche, pour les peaux qui tiraillent.":"Layered hydration, from lightest to richest, for skin that feels tight.",
    "Protection":"Protection","Barrière renforcée":"Stronger skin barrier",
    "Un bouclier quotidien qui renforce la barrière cutanée face aux agressions.":"A daily shield to help strengthen the skin barrier against external stressors.",
    "Répare":"Repair","Régénération nocturne":"Overnight renewal",
    "La nuit, la peau se régénère : trois soins pour l'accompagner jusqu'au matin.":"Skin renews overnight: three products to support it until morning.",
    "Envie de composer la vôtre ?":"Want to build your own?",
    "Choisissez 3 soins au Bar à routines : nous les rangeons dans le bon ordre, et votre routine complète est à −20 %.":"Choose 3 products in our routine builder: we put them in the right order and your complete routine is 20% off.",
    "Composer ma routine":"Build my routine","Le cercle Onaé":"The Onaé Circle",
    "Chaque soin vous fait briller deux fois.":"Every purchase brings you twice the glow.",
    "−10 % sur votre première commande en vous inscrivant à la lettre, puis nos rituels et nouveautés en avant-première.":"Get 10% off your first order when you sign up, plus early access to our rituals and new arrivals.",
    "Je m'inscris":"Sign me up","Deux lettres par mois, désinscription en un clic.":"Two emails a month. Unsubscribe in one click.",
    "vos achats deviennent des éclats":"your purchases earn points",
    "Rejoignez le cercle Onaé":"Join the Onaé Circle",
    "Une lettre rare et précieuse : nos rituels, les secrets de nos formules et nos nouveautés, avant tout le monde.":"A thoughtful note with our rituals, formula insights and new arrivals — before anyone else.",
    "Jamais plus de deux fois par mois.":"No more than twice a month.",
    "Votre adresse e-mail":"Your email address","J'accepte de recevoir la newsletter Onaé et j'ai lu la politique de confidentialité .":"I agree to receive the Onaé newsletter and have read the privacy policy.",
    "Inscription en 10 secondes, désinscription en un clic.":"Sign up in 10 seconds and unsubscribe in one click.",
    "Bienvenue dans le Cercle":"Welcome to the Circle",
    "Votre code −10 % vous attend dans votre boîte mail.":"Your 10% discount code is waiting in your inbox.",
    "Pensez à regarder dans les promotions ou les indésirables.":"Please check your promotions or spam folder.",
    "Soins Visage pour les peaux en burn-out : sérums et crèmes aux peptides":"Face care for skin under stress: peptide serums and creams",
    "Stress, pollution, manque de sommeil : votre peau encaisse chaque jour.":"Stress, pollution and lack of sleep take their toll on your skin every day.",
    "Quand elle perd son éclat, tiraille ou semble moins confortable, elle exprime ce que l'on appelle le burn-out cutané.":"When it loses radiance, feels tight or becomes less comfortable, this is what we call skin burnout.",
    "Nos soins ciblés aident à préserver son équilibre et à retrouver une peau lumineuse et confortable.":"Our targeted skincare helps maintain balance and restore a radiant, comfortable feel.",
    "Les soins visage Onaé":"Onaé Face Care","Ce que votre peau ressent, ce que vous ressentez":"What your skin feels — and what you feel",
    "Bienfait peau":"Skin benefit","Un éclat qui revient":"Radiance returns",
    "Peptides et niacinamide réveillent les teints ternes : la peau s'unifie, le grain s'affine, la lumière revient.":"Peptides and niacinamide revive dull-looking complexions: skin looks more even, texture more refined and radiance restored.",
    "Une peau qui se répare":"Skin that feels renewed",
    "Céramides, rétinol encapsulé et huiles précieuses aident à renforcer la barrière cutanée et à préserver le confort de la peau pendant la nuit.":"Ceramides, encapsulated retinol and precious oils help strengthen the skin barrier and maintain comfort overnight.",
    "La confiance, sans filtre":"Confidence, unfiltered",
    "Une peau qui n'a plus besoin d'être cachée change votre façon de vous regarder, et d'entrer dans une pièce.":"When you no longer feel the need to hide your skin, it can change how you see yourself and how you walk into a room.",
    "Une hydratation qui dure":"Hydration that lasts",
    "L'acide hyaluronique gorge la peau d'eau et la protège de la pollution, du froid et du stress. Souple et confortable du matin au soir.":"Hyaluronic acid helps replenish skin with moisture and protect it from pollution, cold and stress, leaving it supple and comfortable from morning to evening.",
    "Le geste qui recentre":"A moment to reset",
    "Des textures sensorielles qui fondent sous les doigts. Quelques minutes rien qu'à vous, matin et soir, pour ralentir.":"Sensory textures that melt beneath your fingertips. A few minutes just for you, morning and evening, to slow down.",
    "Une routine enfin simple":"A simpler routine at last",
    "Des formules clean pensées pour s'associer entre elles. Moins de produits, plus de résultats, et l'esprit libre.":"Clean formulas designed to work together. Fewer products, more results and a clearer mind.",
    "Bienfait émotionnel":"Emotional benefit","Bienfaits peau":"Skin benefits",
    "Découvrir tous les soins visage":"Explore all face care","Avant · Après":"Before · After","Le changement se voit.":"See the difference.",
    "Photo avant":"Before photo","Photo après":"After photo","Jour 0":"Day 0","28 j":"28 days",
    "Peau mise à rude épreuve":"Skin under stress","Peau déshydratée":"Dehydrated skin",
    "Rituel o·répare · 4 semaines":"o·répare ritual · 4 weeks",
    "Un réveil reposé, et que ça se voie":"Wake up looking as rested as you feel",
    "Les nuits courtes finissent par s'inscrire sur le visage.":"Short nights eventually show on your face.",
    "Ici, la peau travaille pendant votre sommeil.":"Here, your skin is cared for while you sleep.",
    "Au réveil, on vous demande si vous rentrez de vacances.":"In the morning, people ask if you've just come back from holiday.",
    "Traits visiblement reposés":"Features look more rested","Peau plus ferme au toucher":"Skin feels firmer",
    "Barrière cutanée renforcée":"Stronger skin barrier","Je régénère ma peau":"Restore my skin",
    "Rituel o·boost · 4 semaines":"o·boost ritual · 4 weeks",
    "Le matin où votre reflet vous surprend":"The morning your reflection surprises you",
    "Teint terne, inconfort, grain irrégulier : autant de signes d'une peau mise à rude épreuve.":"Dullness, discomfort and uneven texture can all be signs of skin under stress.",
    "Avec une routine adaptée, elle retrouve progressivement confort et éclat.":"With a suitable routine, skin can gradually regain comfort and radiance.",
    "Teint plus uniforme":"More even-looking complexion","Grain de peau affiné":"Refined skin texture",
    "Éclat visible dès le réveil":"Visible radiance from the moment you wake",
    "Je retrouve mon éclat":"Bring back my glow",
    "Rituel o·hydraline · 3 semaines":"o·hydraline ritual · 3 weeks",
    "Le jour où votre peau cesse de tirer":"The day your skin stops feeling tight",
    "Ce tiraillement après la douche, le maquillage qui marque les ridules, la peau qui réclame toute la journée.":"That tight feeling after a shower, makeup settling into fine lines, skin asking for moisture all day.",
    "Et puis le confort revient, et vous n'y pensez plus du tout.":"Then comfort returns, and you hardly think about it.",
    "Peau souple et rebondie":"Supple, plump-looking skin",
    "Ridules de déshydratation estompées":"Dryness-related fine lines appear softened",
    "Confort du matin au soir":"Comfort from morning to evening",
    "Je réhydrate ma peau":"Rehydrate my skin",
    "Formules clean des actifs choisis pour leur efficacité":"Clean formulas with carefully selected active ingredients",
    "une marque pensée ici, pour votre peau":"a brand developed here, for your skin",
    "des soins sincères, du flacon à la formule":"honest skincare, from bottle to formula",
    "Philosophie Onaé":"The Onaé philosophy",
    "Votre peau mérite une attention sincère":"Your skin deserves thoughtful care",
    "Au-delà des formules, chaque soin Onaé est conçu pour s'intégrer à votre quotidien — et transformer votre rapport à vous-même.":"Beyond the formulas, every Onaé product is designed to fit into your daily life — and change how you feel about caring for yourself.",
    "Votre routine, votre rituel.":"Your routine, your ritual.",
    "Pourquoi prendre soin de son visage":"Why care for your face",
    "Votre visage raconte vos journées":"Your face tells the story of your days",
    "Il reflète votre énergie, vos émotions, vos nuits.":"It reflects your energy, emotions and sleep.",
    "Stress, manque de sommeil, pollution, écrans : sa barrière se fragilise, la peau tiraille, perd son éclat et réagit plus vite.":"Stress, lack of sleep, pollution and screens can weaken the skin barrier, leaving skin feeling tight, dull and more reactive.",
    "Les formules Onaé accompagnent les peaux en burn-out cutané : peptides, prébiotiques et acide hyaluronique aident à préserver le microbiome, soutenir la barrière cutanée et raviver l'éclat.":"Onaé formulas support skin under stress: peptides, prebiotics and hyaluronic acid help maintain the microbiome, support the skin barrier and revive radiance.",
    "01 Nettoyer chaque jour":"01 Cleanse every day",
    "Éliminer les impuretés, l'excès de sébum et les résidus de pollution permet au teint de retrouver sa clarté naturelle.":"Removing impurities, excess oil and pollution residue helps restore the complexion's natural clarity.",
    "Un geste fondateur, souvent négligé.":"A foundational step that is often overlooked.",
    "02 Hydrater en profondeur":"02 Hydrate deeply",
    "L'hydratation préserve l'élasticité, renforce la barrière cutanée et prévient les premiers signes du vieillissement.":"Hydration helps preserve elasticity, strengthen the skin barrier and prevent early visible signs of ageing.",
    "Pas un luxe — une nécessité biologique.":"Not a luxury — a biological necessity.",
    "03 Traiter avec précision":"03 Treat with precision",
    "Peptides, rétinol encapsulé, acide hyaluronique multi-poids : chaque formule Onaé cible un mécanisme précis pour des résultats mesurables, pas de promesses vagues.":"Peptides, encapsulated retinol and multi-weight hyaluronic acid: every Onaé formula targets a specific mechanism for measurable results, not vague promises.",
    "Au-delà du visible":"Beyond the visible",
    "Prendre soin de soi, c'est aussi prendre soin de qui vous êtes":"Taking care of yourself is also part of who you are",
    "Confiance retrouvée":"Confidence restored",
    "Une peau apaisée et lumineuse modifie profondément le regard qu'on porte sur soi.":"Calm, radiant-looking skin can change the way you see yourself.",
    "Les personnes qui utilisent Onaé rapportent une confiance accrue dès les premières semaines.":"People who use Onaé report feeling more confident within the first few weeks.",
    "Rituel ancré dans le quotidien":"A ritual that fits everyday life",
    "Les textures et les formules Onaé sont pensées pour que le soin devienne un moment de plaisir — pas une contrainte.":"Onaé textures and formulas are designed to make skincare a pleasure, not a chore.",
    "Matin ou soir, il s'installe naturellement.":"Morning or evening, it fits in naturally.",
    "Résultats durables, pas éphémères":"Lasting results, not fleeting ones",
    "Contrairement aux soins express, les actifs Onaé s'accumulent dans le temps.":"Unlike quick fixes, Onaé actives build their effects over time.",
    "Votre peau continue de progresser semaine après semaine.":"Your skin continues to improve week after week.",
    "Nos conseils d’expertes":"Expert advice","Lire l’article":"Read article",
    "Tous les articles du Journal":"All Journal articles",
    "Inscription en 10 secondes, désinscription en un clic.":"Sign up in 10 seconds and unsubscribe in one click.",
    "Le soin ciblé":"Targeted care","Le peptide signature":"The signature peptide",
    "Traits marqués":"Visible signs of tiredness","Teint éteint":"Dull-looking complexion",
    "Peau qui tiraille":"Skin feeling tight","La texture":"The texture",
    "Après 3 semaines":"After 3 weeks","Après 1 mois":"After 1 month","Après 2 mois":"After 2 months",
    "Après 3 mois":"After 3 months","Résultats bientôt":"Results coming soon",
    "Composition complète (INCI)":"Full Ingredients (INCI)","Comment l'utiliser":"How to use",
    "gestes, tout en douceur":"steps, gently","Ingrédients clés":"Key ingredients",
    "Preuves & science":"Evidence & science","Une réelle":"Real","efficacité":"effectiveness",
    "Une expérience":"An experience","à la hauteur":"that lives up to expectations",
    "Livraison offerte":"Free delivery","En France et partout en Europe, sans minimum d'achat.":"In France and across Europe, with no minimum spend.",
    "Expédiée sous 24h":"Dispatched within 24 hours",
    "Préparée avec soin, livrée en 2 à 3 jours ouvrés en France.":"Carefully prepared and delivered in 2–3 business days in France.",
    "Paiement 100 % sécurisé":"100% secure payment",
    "Carte, Apple Pay, Google Pay — vos données ne nous appartiennent jamais.":"Card, Apple Pay and Google Pay — your payment details never pass through our servers.",
    "30 jours pour nous retourner un soin non ouvert, frais de retour remboursés.":"Return an unopened product within 30 days; return shipping is reimbursed.",
    "Révélez la peau que":"Reveal the skin you","vous méritez.":"deserve.","J'en profite":"Shop now",
    "J'ajoute au panier":"Add to bag","Votre avis compte":"Your review matters",
    "Votre note":"Your rating","Titre de votre avis":"Review title","Votre expérience":"Your experience",
    "Votre type de peau":"Your skin type","Vos photos":"Your photos","Publier mon avis":"Submit my review",
    "achat vérifié":"verified purchase","Touchez une étoile":"Tap a star","20 caractères minimum":"At least 20 characters",
    "Étude sur l'ingrédient, non sur le sérum":"Study on the ingredient, not on the serum",
    "Entrez dans le cercle.":"Join the Circle.","Votre premier rituel à −10 %.":"Get 10% off your first ritual.",
    "Une lettre rare, pensée pour les peaux qui en ont assez de courir : nos rituels en avant-première, les conseils du Journal, et un code personnel dès votre inscription.":"A thoughtful note for skin that needs a slower pace: early access to our rituals, advice from The Journal, and a personal code when you sign up.",
    "Votre bienvenue":"A welcome gift","sur votre première commande":"off your first order",
    "−10 % sur votre 1re commande":"10% off your first order","Code envoyé par e-mail, valable 7 jours.":"Code sent by email, valid for 7 days.",
    "Rituels en avant-première":"Early access to rituals","Nouveautés et éditions limitées en premier.":"Be first to hear about new arrivals and limited editions.",
    "Les conseils du Journal":"Advice from The Journal","Deux lettres par mois, jamais plus.":"Two emails a month, never more.",
    "Recevoir mon −10 %":"Get my 10% off","Désinscription en un clic. Code réservé à une 1re commande, hors routine sur mesure.":"Unsubscribe in one click. Offer valid on a first order, excluding custom routines.",
    "Onaé Privilège : vos achats deviennent des éclats, +50 éclats en nous rejoignant":"Onaé Privilege: your purchases earn points, plus 50 points when you join",
    "Votre e-mail":"Your email","Recevoir mon −10&nbsp;%":"Get my 10% off"
  });
  Object.assign(DICT, {
    "Regard · Le burn-out cutané se lit aussi ici":"Eye area · signs of skin stress show here too",
    "Soins Yeux : soins du contour des yeux, cernes, poches et ridules":"Eye care: treatments for dark circles, puffiness and fine lines",
    "Nuits courtes, stress, écrans et pollution : le contour des yeux est particulièrement exposé aux agressions du quotidien.":"Short nights, stress, screens and pollution leave the eye area especially exposed to everyday stressors.",
    "Découvrez nos crèmes, sérums et patchs hydrogel pour hydrater cette zone délicate et améliorer l’apparence des cernes, des poches et des ridules.":"Discover our creams, serums and hydrogel patches to hydrate this delicate area and improve the appearance of dark circles, puffiness and fine lines.",
    "Les soins yeux Onaé":"Onaé Eye Care","Un regard qui se réveille, une confiance qui revient":"A refreshed-looking eye area, renewed confidence",
    "Des rides atténuées":"Wrinkles appear softened",
    "L'acide hyaluronique et la dipalmitoyl hydroxyproline lissent visiblement les rides, ridules et pattes d'oie du contour de l'œil.":"Hyaluronic acid and dipalmitoyl hydroxyproline help visibly smooth the appearance of wrinkles, fine lines and crow's feet around the eyes.",
    "Un regard reboosté":"A refreshed-looking eye area",
    "Le contour de l'œil paraît plus lisse, plus frais et plus reposé : le regard retrouve tout son éclat.":"The eye area looks smoother, fresher and more rested, bringing back its natural radiance.",
    "Se reconnaître au réveil":"Recognise yourself in the mirror again",
    "Prendre soin du contour des yeux, l'une des zones les plus délicates du visage, et retrouver un regard lumineux qui vous ressemble.":"Caring for one of the most delicate areas of the face can help you rediscover a bright, refreshed-looking gaze.",
    "Une peau raffermie":"Firmer-looking skin",
    "Aloe vera, jojoba et beurre de karité bio : la peau fine du contour de l'œil retrouve tonus, fermeté et élasticité.":"Aloe vera, jojoba and organic shea butter help the delicate eye area look toned, firm and supple.",
    "Le geste qui réveille":"The ritual that wakes you up",
    "Une pression de crème, quelques tapotements du bout de l'annulaire : trente secondes pour vous, matin et soir.":"A small amount of cream and a few gentle taps with your ring finger: 30 seconds for yourself, morning and evening.",
    "Un soin sincère":"Thoughtful care",
    "100 % d'origine naturelle, vegan, certifié COSMOS NATURAL par Ecocert et non testé sur les animaux.":"100% natural origin, vegan, COSMOS NATURAL certified by Ecocert and not tested on animals.",
    "Le jour où les cernes passent au second plan":"The day dark circles take a back seat",
    "Nuits courtes, écrans et stress peuvent marquer le contour des yeux.":"Short nights, screens and stress can show around the eyes.",
    "Une routine adaptée aide à hydrater cette zone fine et à raviver visiblement le regard.":"A suitable routine helps hydrate this delicate area and revive the look of the eyes.",
    "Cernes estompés":"Dark circles appear softened","Regard plus lumineux":"Brighter-looking eyes",
    "Poches visiblement atténuées":"Puffiness appears reduced","Contour de l'œil plus lisse":"Smoother-looking eye area",
    "Un geste rapide, chaque matin":"A quick step every morning","J'estompe mes cernes":"Reduce the look of dark circles",
    "J'atténue mes poches":"Reduce the look of puffiness","Je réveille mon regard":"Refresh my eye area",
    "Cheveux · Face aux agressions du quotidien":"Hair · Protection from everyday stressors",
    "Soins Cheveux : shampoings, masques et huile au romarin":"Hair care: shampoos, masks and rosemary oil",
    "Pollution, chaleur, coiffages répétés, frottements… Vos cheveux aussi sont mis à rude épreuve.":"Pollution, heat, repeated styling and friction… your hair is exposed to everyday stressors too.",
    "Quand ils deviennent ternes, secs ou cassants, Onaé vous accompagne avec des soins ciblés au romarin, à la kératine et aux huiles végétales pour nourrir, renforcer et raviver leur éclat.":"When hair looks dull, dry or brittle, Onaé offers targeted care with rosemary, keratin and botanical oils to nourish, strengthen and revive shine.",
    "Les soins cheveux Onaé":"Onaé Hair Care","Des racines plus fortes, une confiance qui repousse":"Stronger roots, renewed confidence",
    "Un cuir chevelu nourri":"A nourished scalp",
    "Huiles de tournesol, d'avocat, d'olive et d'amande douce bio nourrissent le cuir chevelu, là où naît la beauté du cheveu.":"Organic sunflower, avocado, olive and sweet almond oils nourish the scalp, where healthy-looking hair begins.",
    "La brillance retrouvée":"Shine restored",
    "Argan et chanvre gainent la fibre : les cheveux secs ou cassants retrouvent souplesse, douceur et lumière.":"Argan and hemp oils help coat the hair fibre, bringing softness, flexibility and shine to dry or brittle-looking hair.",
    "Se regarder sans compter":"Feel confident without second thoughts",
    "Ne plus compter les cheveux dans la brosse, oser l'attache haute, passer la main dans des cheveux qui vous ressemblent.":"Feel free to style your hair as you like and run your fingers through hair that feels like you.",
    "Des cheveux renforcés":"Stronger-looking hair",
    "Le romarin et l'extrait d'ortie accompagnent des cheveux plus résistants, de la racine aux pointes.":"Rosemary and nettle extract help hair feel stronger, from root to tip.",
    "Le massage qui apaise":"A soothing massage",
    "Quelques gouttes, la fraîcheur de la menthe poivrée sous les doigts, et un vrai moment pour soi avant le shampooing.":"A few drops, the fresh feel of peppermint beneath your fingertips, and a moment for yourself before shampooing.",
    "Prendre soin de soi sans rien sacrifier.":"Care for yourself without compromise.",
    "Le jour où vos boucles reprennent leur ressort":"The day your curls bounce back",
    "Des boucles sèches qui frisent, se cassent et ne tiennent plus, cette impression que vos cheveux ne vous ressemblent plus.":"Dry curls that frizz, break and lose their shape can make your hair feel unlike you.",
    "Puis la fibre retrouve son hydratation, les boucles se dessinent, et vous recommencez à jouer avec.":"With hydration, curls become more defined and you can enjoy styling them again.",
    "Boucles visiblement redessinées":"More defined-looking curls","Moins de frisottis":"Less frizz",
    "Longueurs plus souples et brillantes":"Softer, shinier lengths","Je sublime mes boucles":"Enhance my curls",
    "Changement de saison, stress et habitudes de coiffage peuvent fragiliser la fibre.":"Seasonal changes, stress and styling habits can leave hair feeling more fragile.",
    "Un rituel adapté aide à prendre soin du cuir chevelu et à préserver la beauté des longueurs.":"A suitable routine helps care for the scalp and maintain healthy-looking lengths.",
    "Cuir chevelu nourri et apaisé":"A nourished, soothed scalp",
    "Longueurs d’apparence plus forte":"Stronger-looking lengths",
    "Un rituel de massage qui fait du bien":"A feel-good massage ritual",
    "Je prends soin de mes racines":"Care for my roots",
    "La lumière dans vos cheveux":"Bring light back to your hair",
    "Des longueurs sèches et mates qui absorbent la lumière au lieu de la refléter.":"Dry, dull lengths that absorb light instead of reflecting it.",
    "Avec l'argan et le chanvre, la fibre est gainée : vos cheveux retrouvent douceur et éclat.":"With argan and hemp, the hair fibre is coated, helping restore softness and shine.",
    "Brillance visible":"Visible shine","Toucher plus doux":"Softer feel",
    "Cheveux secs nourris":"Nourished dry hair","Je redonne de l'éclat":"Bring back the shine",
    "Le cuir chevelu est le sol où poussent vos cheveux":"Your scalp is the ground from which your hair grows",
    "Stress, changements de saison, pollution, coiffages répétés : il est sollicité chaque jour, et pourtant on l'oublie presque toujours.":"Stress, seasonal changes, pollution and repeated styling affect the scalp every day, yet it is often overlooked.",
    "C'est lui qui conditionne la force et la vitalité de chaque cheveu.":"It plays an important role in the strength and vitality of every strand.",
    "Nos formules sont conçues pour agir à la racine, pas seulement sur les longueurs, avec des huiles végétales bio et des actifs naturels comme le romarin, l'ortie et la menthe poivrée.":"Our formulas are designed to care for roots, not just lengths, with organic botanical oils and natural actives such as rosemary, nettle and peppermint.",
    "01 Masser le cuir chevelu":"01 Massage the scalp",
    "Quelques minutes de massage du bout des doigts répartissent le soin et réveillent le cuir chevelu.":"A few minutes of fingertip massage help distribute the product and refresh the scalp.",
    "Le geste le plus simple, et le plus oublié.":"The simplest step — and the most overlooked.",
    "02 Nourrir à la racine":"02 Nourish at the roots",
    "Les huiles végétales bio laissées en pose nourrissent le cuir chevelu et préparent des cheveux plus forts, dès leur naissance.":"Leave-in organic botanical oils nourish the scalp and help support stronger-looking hair as it grows.",
    "03 Protéger les longueurs":"03 Protect the lengths",
    "Argan, chanvre et ricin gainent la fibre pour limiter la casse et redonner souplesse et brillance aux cheveux secs ou fragilisés.":"Argan, hemp and castor oils help coat the hair fibre, reduce breakage and restore softness and shine to dry or fragile-looking hair.",
    "Prendre soin de ses cheveux, c'est s'offrir un moment de lenteur.":"Caring for your hair is a chance to slow down.",
    "Un massage, une respiration, et la sensation de se retrouver.":"A massage, a deep breath, and a moment to reconnect with yourself.",
    "Des cheveux plus forts et plus brillants changent la façon dont on se regarde, et dont on se coiffe le matin.":"Stronger, shinier-looking hair can change how you see yourself and style your hair in the morning.",
    "Une à trois fois par semaine, le massage à l'huile devient un rendez-vous avec soi-même, avant le shampooing ou le temps d'une nuit.":"Once to three times a week, an oil massage can become a moment for yourself, before shampooing or overnight.",
    "Le cheveu se renouvelle lentement : la régularité est la clé.":"Hair renews slowly: consistency is key.",
    "Semaine après semaine, la différence se voit et se sent.":"Week after week, the difference can be seen and felt."
  });
  var DICT_KEYS = Object.keys(DICT).sort(function(a,b){return b.length-a.length;});
  function translateText(value) {
    if (!value) return value;
    var trimmed = value.trim();
    if (DICT[trimmed]) return value.replace(trimmed, DICT[trimmed]);
    var out = value;
    DICT_KEYS.forEach(function (key) {
      if (out.indexOf(key) !== -1) out = out.split(key).join(DICT[key]);
    });
    return out;
  }

  var catalogPromise = null;
  function loadTranslations() {
    if (!catalogPromise) {
      catalogPromise = fetch('/en-products.json', { cache: 'force-cache' })
        .then(function(r){ if (!r.ok) throw new Error('English catalogue unavailable'); return r.json(); })
        .catch(function(){ return {}; });
    }
    return catalogPromise;
  }
  function money(value) {
    var n = Number(value);
    return Number.isFinite(n) ? '€' + n.toFixed(2) : value;
  }
  function mergeProduct(p, translations) {
    var t = translations && translations[p.id];
    if (!t) return p;
    var out = Object.assign({}, p, t);
    var englishName = [out.name, out.name_line2].filter(Boolean).join(' ').trim();
    out.seo_h1 = englishName;
    out.seo_title = englishName + ' | Onaé';
    out.seo_description = out.description || out.subtitle || ('Discover ' + englishName + ' by Onaé.');
    out.image_alt = t.image_alt || (englishName + ' — Onaé Paris');
    ['gamme_label','badge','stock_label','origin'].forEach(function(k) {
      if (typeof out[k] === 'string') out[k] = translateText(out[k]);
    });
    if (Array.isArray(t.ingredients)) out.ingredients = t.ingredients.slice();
    else if (Array.isArray(p.ingredients)) out.ingredients = p.ingredients.map(translateText);
    if (!t.ingredients_full) delete out.ingredients_full;
    /* Do not reintroduce French-only editorial/science panels after the English page hydrates. */
    if (!t.fatigue_active) delete out.fatigue_active;
    if (!t.texture) delete out.texture;
    if (!t.science) delete out.science;
    if (!t.efficacy) out.efficacy = null;
    if (!t.projection) out.projection = null;
    if (Array.isArray(out.efficacy_when)) out.efficacy_when = out.efficacy_when.map(translateText);
    if (Array.isArray(p.bundles)) {
      out.bundles = p.bundles.map(function(b) {
        var bt = t.bundles && t.bundles[b.id] || {};
        var merged = Object.assign({}, b, bt);
        if (typeof b.price_raw === 'number') merged.price = money(b.price_raw);
        if (typeof b.original_price_raw === 'number') merged.original_price = money(b.original_price_raw);
        if (b.name && !bt.name) merged.name = translateText(b.name);
        if (b.description && !bt.description) merged.description = translateText(b.description);
        if (b.popular_label) merged.popular_label = translateText(b.popular_label);
        if (b.tag) merged.tag = translateText(b.tag);
        return merged;
      });
    }
    if (Array.isArray(p.proof)) {
      out.proof = p.proof.map(function(item) {
        return Object.assign({}, item, {value:translateText(item.value),label:translateText(item.label)});
      });
    }
    if (Array.isArray(p.benefits)) {
      out.benefits = p.benefits.map(function(item) {
        if (typeof item === 'string') return translateText(item);
        return Object.assign({}, item, {title:translateText(item.title),desc:translateText(item.desc)});
      });
    }
    if (Array.isArray(p.how_to_use)) {
      out.how_to_use = p.how_to_use.map(function(item) {
        if (typeof item === 'string') return translateText(item);
        return Object.assign({}, item, {title:translateText(item.title),desc:translateText(item.desc)});
      });
    }
    if (Array.isArray(p.faq)) {
      out.faq = p.faq.map(function(item) {
        return Object.assign({}, item, {q:translateText(item.q),a:translateText(item.a)});
      });
    }
    return out;
  }
  function localizeCatalog(products) {
    return loadTranslations().then(function(translations) {
      window.__ONAE_EN_PRODUCTS__ = translations;
      return (products || []).map(function(p){ return mergeProduct(p, translations); });
    });
  }

  var EN_PAGES = new Set([
    '/', '/index.html', '/soins-visage.html', '/soins-yeux.html', '/soins-cheveux.html',
    '/nos-gammes.html', '/gamme-boost.html', '/gamme-care.html', '/gamme-hydraline.html',
    '/gamme-repare.html', '/coffrets-duos.html', '/routine.html', '/routine-peptides.html',
    '/notre-histoire.html', '/nos-engagements.html', '/nos-ingredients.html', '/faq.html',
    '/livraison-retours.html', '/contact.html', '/blog.html', '/bar-a-routines.html',
    '/fidelite.html', '/homme.html', '/panier.html', '/checkout.html', '/paiement.html',
    '/mon-compte.html', '/compte.html', '/suivi-commande.html',
    '/alternatives-retinol.html', '/blog-acide-hyaluronique-guide.html', '/blog-alternative-retinol.html',
    '/blog-burn-out-de-la-peau.html', '/blog-cernes-et-poches.html', '/blog-cuir-chevelu-gras-pellicules.html',
    '/blog-keratine-cheveux-abimes.html', '/blog-lire-une-liste-inci.html', '/blog-microbiome-cutane.html',
    '/blog-niacinamide-bienfaits.html', '/blog-ordre-application-soins-visage.html', '/blog-patchs-yeux-mode-emploi.html',
    '/blog-peau-deshydratee-ou-peau-seche.html', '/blog-peeling-aha-exfoliation-douce.html', '/blog-peptides-anti-age.html',
    '/blog-romarin-cheveux.html', '/blog-routine-cheveux-boucles.html', '/blog-routine-matin-soir.html',
    '/blog-taches-pigmentaires-teint-unifie.html', '/blog-vitamine-c-visage.html',
    '/carte-cadeau.html', '/diagnostic.html', '/makeup.html', '/presse-partenariats.html'
  ]);
  function rewriteLink(a) {
    if (!a || a.dataset.onaeLangDone) return;
    var raw = a.getAttribute('href');
    if (!raw || raw.charAt(0) === '#' || /^(mailto:|tel:|javascript:|data:)/i.test(raw)) return;
    var u;
    try { u = new URL(raw, location.origin); } catch (_) { return; }
    if (u.origin !== location.origin || /^\/en(?:\/|$)/.test(u.pathname)) return;
    if (/\.(?:jpg|jpeg|png|gif|webp|svg|pdf|mp4|webm|js|css|json|xml|txt)$/i.test(u.pathname)) return;
    if (/^\/api\//.test(u.pathname)) return;
    /* Do not send shoppers to untranslated Journal articles or unsupported pages. */
    if (!EN_PAGES.has(u.pathname) && !/^\/produits\/[a-z0-9-]+$/i.test(u.pathname)) return;
    u.pathname = '/en' + (u.pathname === '/' ? '/' : u.pathname);
    a.setAttribute('href', u.pathname + u.search + u.hash);
    a.dataset.onaeLangDone = '1';
  }
  function switchHref(lang) {
    var p = location.pathname.replace(/^\/en(?=\/|$)/, '') || '/';
    var u = p + location.search + location.hash;
    return lang === 'en' ? '/en' + (p === '/' ? '/' : p) + location.search + location.hash : u;
  }
  function addLanguageSwitch() {
    if (document.querySelector('.onae-lang-switch')) return;
    var host = document.querySelector('.header .hactions') || document.querySelector('header.header') || document.querySelector('.header') || document.querySelector('.ph-sec') || document.querySelector('.nav-icons');
    if (!host) return;
    var wrap = document.createElement('nav');
    wrap.className = 'onae-lang-switch';
    wrap.setAttribute('aria-label','Language');
    wrap.innerHTML = '<a href="' + switchHref('fr') + '" lang="fr">FR</a><span aria-hidden="true">/</span><a href="' + switchHref('en') + '" lang="en" aria-current="page">EN</a>';
    host.appendChild(wrap);
  }
  function translateDOM(root) {
    if (!root || !document.createTreeWalker) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var nodes = [], node;
    while ((node = walker.nextNode())) {
      var parent = node.parentElement;
      if (!parent || /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|INPUT|CODE|PRE|SVG)$/i.test(parent.tagName)) continue;
      if (parent.closest('[data-no-translate],script,style,svg,textarea,input,code,pre')) continue;
      nodes.push(node);
    }
    nodes.forEach(function(n) {
      var next = translateText(n.nodeValue);
      if (next !== n.nodeValue) n.nodeValue = next;
    });
    root.querySelectorAll && root.querySelectorAll('[placeholder],[aria-label],[title]').forEach(function(el) {
      ['placeholder','aria-label','title'].forEach(function(attr) {
        if (el.hasAttribute(attr)) el.setAttribute(attr, translateText(el.getAttribute(attr)));
      });
    });
    root.querySelectorAll && root.querySelectorAll('a[href]').forEach(rewriteLink);
  }
  function start() {
    document.documentElement.lang = 'en';
    addLanguageSwitch();
    translateDOM(document.body);
    var style = document.createElement('style');
    style.textContent = '.onae-lang-switch{display:inline-flex!important;align-items:center;gap:6px;margin-left:12px;font:500 10px/1.2 var(--font-b,Arial,sans-serif);letter-spacing:.12em;color:#68616a;white-space:nowrap;z-index:5}.onae-lang-switch a{padding:5px 3px;text-decoration:none}.onae-lang-switch a[aria-current=page]{color:#9a5266;border-bottom:1px solid #c9556e}.onae-lang-switch span{opacity:.5}@media(max-width:767px){.onae-lang-switch{margin-left:7px;gap:3px;font-size:9px}}';
    document.head.appendChild(style);
    if (window.MutationObserver) {
      var observer = new MutationObserver(function(records) {
        records.forEach(function(record) {
          if (record.type === 'childList') record.addedNodes.forEach(function(n) {
            if (n.nodeType === 1) { translateDOM(n); if (n.matches && n.matches('.header,.hactions')) addLanguageSwitch(); }
            else if (n.nodeType === 3) { var v=translateText(n.nodeValue); if(v!==n.nodeValue)n.nodeValue=v; }
          });
          else if (record.type === 'characterData') {
            var v=translateText(record.target.nodeValue);
            if(v!==record.target.nodeValue)record.target.nodeValue=v;
          }
        });
        addLanguageSwitch();
      });
      observer.observe(document.body,{childList:true,subtree:true,characterData:true});
    }
    loadTranslations();
  }
  window.OnaeI18n = {
    language:'en',
    translate:translateText,
    product:function(p){ return mergeProduct(p,window.__ONAE_EN_PRODUCTS__ || {}); },
    localizeCatalog:localizeCatalog,
    formatMoney:money
  };
  /* Localise every catalogue consumer (home cards, collections, search, routine builder and cart). */
  var nativeFetch = window.fetch.bind(window);
  window.fetch = function(input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    var pathname = '';
    try { pathname = new URL(url, location.href).pathname; } catch (_) {}
    return nativeFetch(input, init).then(function(response) {
      if (pathname !== '/products.json' || !response.ok) return response;
      return response.clone().json().then(function(data) {
        return localizeCatalog(data.products || []).then(function(products) {
          data.products = products;
          return new Response(JSON.stringify(data), {status:response.status,statusText:response.statusText,headers:response.headers});
        });
      }).catch(function(){ return response; });
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();