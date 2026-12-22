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
  Object.assign(DICT, {
  "Informations légales": "Legal information",
  "Mentions légales": "Legal Notice",
  "Mentions": "Legal",
  "légales": "notice",
  "Conditions générales de vente": "Terms and Conditions of Sale",
  "Conditions Générales de Vente": "Terms and Conditions of Sale",
  "Vente en ligne": "Online sales",
  "Sommaire": "Contents",
  "Éditeur du site": "Website publisher",
  "Éditeur": "Publisher",
  "du site": "of the website",
  "Direction de la publication": "Publication responsibility",
  "Hébergement": "Hosting",
  "Fabrication des soins": "Product manufacturing",
  "Fabrication": "Manufacturing",
  "des soins": "of our products",
  "Propriété intellectuelle": "Intellectual property",
  "Données personnelles": "Personal data",
  "Cookies &amp; traceurs": "Cookies & trackers",
  "Cookies & traceurs": "Cookies & trackers",
  "Médiation &amp; litiges": "Disputes & mediation",
  "Médiation & litiges": "Disputes & mediation",
  "Médiation": "Mediation",
  "Litiges": "Disputes",
  "Champ d'application": "Scope",
  "Produits &amp; prix": "Products & prices",
  "Produits & prix": "Products & prices",
  "Passation de commande": "Placing an order",
  "Droit de rétractation": "Right to cancel",
  "Retours &amp; remboursement": "Returns & refunds",
  "Retours & remboursement": "Returns & refunds",
  "Garanties légales": "Legal guarantees",
  "Responsabilité": "Liability",
  "Droit applicable": "Governing law",
  "En vigueur au 19 octobre 2026": "Effective from 19 October 2026",
  "Dernière mise à jour :": "Last updated:",
  "Mise à jour le 19 octobre 2026": "Last updated: 19 October 2026",
  "La transparence fait partie de nos engagements, au même titre que la clarté de nos formules. Vous trouverez ici toutes les informations sur la société qui édite ce site, son hébergement, la fabrication de nos soins et la protection de vos données.": "Transparency is one of our commitments, just like clarity in our formulas. This page provides information about the company operating this website, its hosting provider, how our products are made and how your personal data is protected.",
  "Transparence et clarté font partie de notre ADN. Retrouvez ici toutes les conditions applicables à vos achats sur www.onaeparis.fr — commandes, paiement, livraison, droit de rétractation et garanties légales.": "Transparency and clarity are at the heart of Onaé. This page sets out the terms that apply to purchases made at www.onaeparis.fr, including orders, payment, delivery, cancellation rights and legal guarantees.",
  "Le site": "The website",
  "est édité par la société suivante, qui commercialise les soins de la marque Onaé Paris.": "is operated by the following company, which sells Onaé Paris skincare products.",
  "Société": "Company",
  "Marque": "Brand",
  "Siège social &amp; contact": "Registered office & contact",
  "Siège social & contact": "Registered office & contact",
  "Formulaire": "Form",
  "Nous contacter": "Contact us",
  "Le directeur de la publication est": "The publisher responsible for this website is",
  ", en qualité de représentant légal de la société éditrice. Il est joignable à l'adresse": ", in their capacity as the legal representative of the publishing company. They can be contacted at",
  "Le site et ses données sont hébergés par Railway. Le nom de domaine est enregistré auprès d'IONOS.": "This website and its data are hosted by Railway. The domain name is registered with IONOS.",
  "Site": "Website",
  "Fabricant &amp; personne responsable (UE)": "Manufacturer & responsible person (EU)",
  "Fabricant & personne responsable (UE)": "Manufacturer & responsible person (EU)",
  "Personne responsable (Royaume-Uni)": "Responsible person (United Kingdom)",
  "La liste complète des ingrédients (INCI) de chaque soin figure sur sa fiche produit et sur son emballage.": "The full INCI ingredient list for each product is shown on its product page and packaging.",
  "L'ensemble des éléments de ce site (marque et logo Onaé, noms des gammes, textes, photographies, visuels, vidéos, animations et mise en page) est protégé par le droit de la propriété intellectuelle et reste la propriété exclusive de la société éditrice ou de ses partenaires.": "All content on this website—including the Onaé name and logo, collection names, text, photographs, graphics, videos, animations and page layouts—is protected by intellectual property law and remains the exclusive property of the publishing company or its partners.",
  "Toute reproduction, représentation, adaptation ou diffusion, totale ou partielle, sans autorisation écrite préalable est interdite et constitue une contrefaçon sanctionnée par le Code de la propriété intellectuelle. Pour toute demande d'utilisation, écrivez-nous à": "Any reproduction, display, adaptation or distribution, in whole or in part, without prior written permission is prohibited and may constitute infringement under the French Intellectual Property Code. For permission requests, please contact us at",
  "Vos données sont traitées dans le respect du Règlement général sur la protection des données (RGPD) et de la loi Informatique et Libertés. Nous ne collectons que ce qui est nécessaire, et nous ne vendons jamais vos données.": "Your personal data is processed in accordance with the General Data Protection Regulation (GDPR) and French data protection law. We only collect what is necessary and never sell your data.",
  "Commandes et compte client :": "Orders and customer account:",
  "nom, adresses, e-mail et téléphone, pour traiter et livrer vos commandes, gérer votre compte et votre programme fidélité. Conservation pendant la relation commerciale, puis selon les durées légales (10 ans pour les pièces comptables).": "Name, addresses, email address and telephone number are used to process and deliver orders, manage your account and administer the rewards programme. Data is retained for the duration of the customer relationship and then for the statutory periods (10 years for accounting records).",
  "Paiement :": "Payment:",
  "les paiements sont traités par Stripe, prestataire certifié PCI-DSS. Nous n'avons jamais accès à vos coordonnées bancaires complètes.": "Payments are processed by Stripe, a PCI DSS-certified provider. Onaé never has access to your full payment card details.",
  "Newsletter :": "Newsletter:",
  "votre e-mail, uniquement avec votre accord. Vous pouvez vous désinscrire à tout moment via le lien présent dans chaque e-mail.": "Your email address is used only with your consent. You can unsubscribe at any time using the link in each email.",
  "Diagnostic de peau :": "Skin analysis:",
  "la photo que vous transmettez est analysée puis immédiatement supprimée, elle n'est jamais stockée. Seuls les résultats du diagnostic sont conservés si vous choisissez de les enregistrer.": "The photo you submit is analysed and then immediately deleted; it is never stored. Only the analysis results are retained if you choose to save them.",
  "Formulaire de contact :": "Contact form:",
  "les informations nécessaires pour vous répondre, conservées le temps du traitement de votre demande.": "The information needed to respond to you, retained for as long as your enquiry is being handled.",
  "Vous disposez d'un droit d'accès, de rectification, d'effacement, d'opposition, de limitation et de portabilité de vos données. Pour l'exercer, écrivez à": "You have the right to access, correct, erase, object to and restrict the processing of your personal data, and to data portability. To exercise these rights, contact us at",
  "Vous pouvez également introduire une réclamation auprès de la CNIL (": "You may also lodge a complaint with the French Data Protection Authority (CNIL) at",
  "Le site utilise des traceurs nécessaires à son fonctionnement, ainsi que des outils de mesure d'audience décrits ci-dessous.": "This website uses cookies and similar technologies that are necessary for its operation, as well as the audience measurement tools described below.",
  "Un cookie de session permet de garder votre compte client ouvert.": "A session cookie keeps you signed in to your customer account.",
  "Le stockage local de votre navigateur mémorise le contenu de votre panier.": "Your browser's local storage remembers the contents of your shopping bag.",
  "La mesure d'audience interne Onaé compte notamment les pages vues, les ajouts au panier et le temps passé. Elle utilise des identifiants aléatoires de navigateur et de session, sans enregistrer l'adresse IP. Vous pouvez la refuser dans le bandeau de choix.": "Onaé's in-house analytics measures, among other things, page views, add-to-bag events and time spent on the website. It uses random browser and session identifiers and does not record IP addresses. You can decline this measurement in the cookie banner.",
  "cet outil tiers de mesure d'audience est chargé uniquement après votre accord explicite. En cas de refus, le tag Google Analytics n'est pas chargé. Si vous acceptez, des informations relatives à votre utilisation du site sont transmises à Google afin de produire des statistiques de fréquentation. Consultez également la": "This third-party analytics tool is loaded only after you give explicit consent. If you decline, the Google Analytics tag is not loaded. If you accept, information about your use of the website is sent to Google to produce visitor statistics. You can also read Google's",
  "politique de confidentialité de Google": "privacy policy",
  "Pixels publicitaires TikTok et Meta (Facebook, Instagram) :": "TikTok and Meta (Facebook, Instagram) advertising pixels:",
  "ces traceurs sont chargés uniquement après votre accord explicite (bouton « Accepter » du bandeau). Ils permettent de mesurer l'efficacité de nos publicités et de vous proposer des publicités Onaé sur ces réseaux : pages et fiches produits consultées, ajouts au panier, début de paiement et commande (soins achetés et montant). Aucune information de paiement n'est transmise. En cas de refus, ils ne sont pas chargés et leurs cookies (_ttp, _fbp, _fbc) sont supprimés. Durée de conservation du choix : 6 mois ; durée de vie des cookies : 13 mois au plus. Consultez les politiques de confidentialité de": "These trackers are loaded only after you give explicit consent (by selecting “Accept” in the banner). They measure the effectiveness of our advertising and allow Onaé adverts to be shown to you on these networks. They may record pages and product pages viewed, additions to bag, checkout starts and orders (products purchased and order value). No payment information is transmitted. If you decline, the pixels are not loaded and their cookies (_ttp, _fbp, _fbc) are deleted. Your consent choice is stored for 6 months; cookies last for no more than 13 months. See the privacy policies of",
  "Vous pouvez modifier votre choix à tout moment :": "You can change your choice at any time:",
  "modifier mes choix de mesure d'audience et de publicité": "change my analytics and advertising preferences",
  "En cas de difficulté, contactez d'abord notre service client à": "If you experience a problem, please contact our customer service team first at",
  "Conformément aux articles L.611-1 et suivants du Code de la consommation, vous pouvez recourir gratuitement au médiateur de la consommation dont nous relevons, après une première réclamation écrite restée sans solution auprès de notre service client :": "Under Articles L.611-1 et seq. of the French Consumer Code, you may refer the matter free of charge to the consumer mediator appointed for Onaé after first submitting a written complaint to our customer service team and receiving no satisfactory resolution:",
  "Centre de la Médiation de la Consommation de Conciliateurs de Justice": "Consumer Mediation Centre of Conciliateurs de Justice",
  "Les présentes mentions légales sont régies par le droit français.": "This Legal Notice is governed by French law.",
  "Une question,": "Any questions",
  "une demande&nbsp;?": "or requests?",
  "Notre équipe vous répond personnellement, du lundi au vendredi.": "Our team responds personally, Monday to Friday.",
  "Transparence et clarté font partie de notre ADN.": "Transparency and clarity are at the heart of Onaé.",
  "Les présentes Conditions Générales de Vente (ci-après « CGV ») régissent l'ensemble des ventes de produits cosmétiques conclues sur le site": "These Terms and Conditions of Sale (the “Terms”) govern all sales of cosmetic products made through the website",
  "), dont le siège est situé 2 rue de la Tour, 78360 Montesson — ci-après désignée « Onaé » ou « le Vendeur ».": "), whose registered office is at 2 rue de la Tour, 78360 Montesson, France — hereinafter referred to as “Onaé” or the “Seller”.",
  "Elles s'appliquent exclusivement aux relations entre Onaé et toute personne physique majeure achetant des produits à des fins personnelles non professionnelles (ci-après « le Client »), à l'exclusion de tout intermédiaire ou revendeur.": "These Terms apply exclusively to purchases made from Onaé by adults acting as consumers for personal, non-professional purposes (the “Customer”). They do not apply to intermediaries or resellers.",
  "Toute commande passée sur le site implique l'acceptation sans réserve des présentes CGV dans leur version en vigueur au moment de la commande. Ces CGV prévalent sur tout autre document émanant du Client.": "Placing an order on the website constitutes unconditional acceptance of these Terms as in force at the time of the order. These Terms take precedence over any other document issued by the Customer.",
  "Pour les commandes réalisées via notre boutique Shopify ou un autre canal, les conditions spécifiques à ce canal peuvent s'appliquer de manière complémentaire.": "Orders placed through onaeparis.fr are governed by these Terms.",
  "Les produits proposés à la vente sont des soins cosmétiques de la marque Onaé Paris. Leur composition (liste INCI), leur contenance, leur mode d'emploi et leurs précautions d'utilisation figurent sur chaque fiche produit et sur l'emballage de chaque soin.": "The products offered for sale are cosmetic products from the Onaé Paris brand. Their ingredients (INCI list), volume, directions for use and precautions are provided on each product page and on the product packaging.",
  "en euros toutes taxes comprises (TTC)": "in euros, inclusive of all applicable taxes (including VAT)",
  ", hors frais de livraison. Onaé se réserve le droit de modifier ses prix à tout moment ; le prix applicable est celui indiqué lors de la validation de la commande.": ", excluding delivery charges. Onaé may change its prices at any time; the price applicable to an order is the one displayed when the order is placed.",
  "Offres promotionnelles :": "Promotional offers:",
  "les promotions et codes de réduction sont valables pendant la durée indiquée, dans la limite des stocks disponibles, et non cumulables sauf mention contraire.": "Promotions and discount codes are valid for the period stated, while stocks last, and cannot be combined unless expressly indicated otherwise.",
  "Prix de référence :": "Reference prices:",
  "les prix barrés correspondent au dernier prix de vente pratiqué sur le site avant la promotion.": "Strikethrough prices show the last selling price displayed on the website before the promotion.",
  "Duos, routines et coffrets :": "Duos, routines and gift sets:",
  "le prix d'un coffret est celui affiché lors de la commande ; aucune décomposition par produit n'est garantie hors promotion.": "The price of a set is the price displayed at checkout. Outside promotional offers, no separate price breakdown for individual products is provided.",
  "La commande est passée exclusivement en ligne, en suivant le processus ci-dessous. Chaque étape constitue un engagement contractuel.": "Orders are placed online by following the steps below. Each step forms part of the contractual ordering process.",
  "Sélection des produits": "Product selection",
  "— ajout au panier, choix des quantités et, le cas échéant, d'un code promotionnel.": "— Add products to your bag, choose quantities and, where applicable, enter a promotional code.",
  "Identification": "Your details",
  "— connexion à votre compte client ou saisie de vos coordonnées (nom, adresse, e-mail, téléphone).": "— Sign in to your customer account or enter your contact details (name, address, email and telephone number).",
  "Vérification du récapitulatif": "Review your order",
  "— contrôle des produits, quantités, prix TTC et frais de livraison avant validation définitive.": "— Check the products, quantities, prices including VAT and delivery charges before final confirmation.",
  "Paiement sécurisé": "Secure payment",
  "— saisie des coordonnées de paiement. La commande n'est confirmée qu'après débit effectif.": "— Enter your payment details. The order is confirmed only once payment has been successfully collected.",
  "Confirmation": "Confirmation",
  "— envoi automatique d'un e-mail récapitulatif constituant l'accusé de réception de la commande.": "— An order summary email is sent automatically as acknowledgement of receipt.",
  "Onaé se réserve le droit de refuser ou d'annuler toute commande suspecte, anormalement volumineuse, ou présentant un risque de fraude. En cas d'annulation, le Client est informé par e-mail et intégralement remboursé.": "Onaé reserves the right to refuse or cancel any suspicious order, unusually large order or order presenting a risk of fraud. If an order is cancelled, the Customer will be notified by email and refunded in full.",
  "Le règlement s'effectue en ligne, au moment de la validation de la commande. Les paiements sont traités par": "Payment is made online when the order is placed. Payments are processed by",
  ", prestataire certifié PCI-DSS niveau 1 — le niveau de certification le plus élevé dans l'industrie du paiement. Onaé n'a jamais accès à vos coordonnées bancaires complètes.": ", a PCI DSS Level 1 certified provider—the highest level of certification in the payment industry. Onaé never has access to your full payment card details.",
  "Carte bancaire": "Payment card",
  "Visa, Mastercard, American Express, Carte Bleue — paiement immédiat, 3D Secure activé.": "Visa, Mastercard, American Express and Carte Bleue. Immediate payment with 3-D Secure enabled.",
  "Paiement en un clic depuis votre appareil mobile ou votre navigateur compatible.": "Pay in one click using a compatible mobile device or browser.",
  "Sécurité maximale": "Secure payments",
  "Protocole TLS, authentification forte (DSP2) et surveillance anti-fraude en temps réel.": "TLS encryption, strong customer authentication (PSD2) and real-time fraud monitoring.",
  "En cas d'échec du paiement ou de transaction refusée, la commande n'est pas enregistrée. Le Client peut réessayer ou contacter notre service client.": "If payment fails or a transaction is declined, the order is not registered. The Customer may try again or contact our customer service team.",
  "Les commandes sont préparées et expédiées depuis notre entrepôt en France dans un délai de": "Orders are prepared and dispatched from our warehouse in France within",
  "suivant la confirmation de paiement (hors week-ends et jours fériés).": "of payment confirmation (excluding weekends and public holidays).",
  "France métropolitaine": "Metropolitan France",
  "2 à 3 jours ouvrés": "2 to 3 business days",
  "5 à 10 jours ouvrés": "5 to 10 business days",
  "7 à 15 jours ouvrés": "7 to 15 business days",
  "Tarif": "Cost",
  "Offerte": "Free",
  "Transporteur": "Carrier",
  "Union européenne (hors France), Suisse, Monaco": "European Union (excluding France), Switzerland and Monaco",
  "Royaume-Uni, États-Unis, Hong Kong, Norvège": "United Kingdom, United States, Hong Kong and Norway",
  "Pays desservis : France métropolitaine, Allemagne, Autriche, Belgique, Bulgarie, Chypre, Croatie, Danemark, Espagne, Estonie, Finlande, Grèce, Hongrie, Irlande, Italie, Lettonie, Lituanie, Luxembourg, Malte, Pays-Bas, Pologne, Portugal, République tchèque, Roumanie, Slovaquie, Slovénie, Suède, Suisse, Monaco, Royaume-Uni, États-Unis, Hong Kong et Norvège. Le pays de livraison est choisi par le Client dans le panier ; seules les adresses situées dans la zone correspondante sont acceptées au paiement.": "Delivery destinations: metropolitan France, Germany, Austria, Belgium, Bulgaria, Cyprus, Croatia, Denmark, Spain, Estonia, Finland, Greece, Hungary, Ireland, Italy, Latvia, Lithuania, Luxembourg, Malta, the Netherlands, Poland, Portugal, the Czech Republic, Romania, Slovakia, Slovenia, Sweden, Switzerland, Monaco, the United Kingdom, the United States, Hong Kong and Norway. The Customer selects the delivery country in the shopping bag; checkout accepts only addresses within the applicable delivery zone.",
  "Pour les livraisons hors Union européenne (Suisse, Royaume-Uni, États-Unis, Hong Kong, Norvège), des droits de douane, taxes à l'importation ou frais de dédouanement peuvent être exigés par les autorités ou le transporteur du pays de destination. Ils ne sont pas inclus dans le prix et restent à la charge du destinataire. Pour le Royaume-Uni, la TVA britannique est comprise dans le prix affiché pour les commandes dont la valeur n'excède pas 135 £ et est collectée par Onaé au moment du paiement ; au-delà de ce montant, la TVA à l'importation et les éventuels droits sont perçus à l'arrivée, à la charge du destinataire.": "For deliveries outside the European Union (Switzerland, the United Kingdom, the United States, Hong Kong and Norway), the destination country's authorities or carrier may charge customs duties, import taxes or clearance fees. These are not included in the price and must be paid by the recipient. For the United Kingdom, UK VAT is included in the displayed price for orders with a value of up to £135 and is collected by Onaé at checkout. Above this amount, import VAT and any applicable duties are collected on arrival and are payable by the recipient.",
  "Le transfert des risques intervient à la livraison au transporteur. En cas de colis endommagé, de livraison manquante ou de vol lors du transport, contactez-nous dans les": "Risk transfers when the parcel is handed to the carrier. If a parcel is damaged, missing or stolen in transit, please contact us within",
  "suivant la date de livraison estimée à": "of the estimated delivery date at",
  "Les délais de livraison sont indicatifs et peuvent varier en période de forte activité (fêtes, promotions). Pour plus d'informations, consultez notre page": "Delivery times are estimates and may vary during busy periods (holidays and promotions). For more information, please see our",
  "Conformément aux articles L.221-18 et suivants du Code de la consommation, le Client dispose d'un délai de": "Under Articles L.221-18 et seq. of the French Consumer Code, the Customer has",
  "à compter de la réception de sa commande pour exercer son droit de rétractation, sans avoir à justifier de motif ni à payer de pénalité.": "from receipt of the order to exercise the right to cancel, without giving a reason or paying a penalty.",
  "Pour exercer ce droit, le Client doit notifier sa décision à Onaé par tout moyen :": "To exercise this right, the Customer must notify Onaé of their decision by any appropriate means:",
  "Par e-mail à": "By email to",
  "en indiquant son numéro de commande et les produits concernés.": "stating the order number and the products concerned.",
  "Via le formulaire de contact disponible sur": "Using the contact form available on",
  "notre page contact": "our contact page",
  "Par courrier postal à : Onaé Cosmetics, 2 rue de la Tour, 78360 Montesson, France.": "By post to: Onaé Cosmetics, 2 rue de la Tour, 78360 Montesson, France.",
  "Exceptions légales :": "Legal exceptions:",
  "conformément à l'article L.221-28 du Code de la consommation, le droit de rétractation ne s'applique pas aux produits descellés ou ouverts après livraison (produits cosmétiques dont le scellé a été brisé). Les produits intacts dans leur emballage d'origine sont éligibles au retour.": "Under Article L.221-28 of the French Consumer Code, the right to cancel does not apply to cosmetic products that have been unsealed or opened after delivery. Products that remain sealed and in their original packaging may be returned.",
  "Une fois la rétractation notifiée, le Client dispose de": "Once the cancellation has been notified, the Customer has",
  "pour renvoyer les produits dans leur état d'origine (emballage intact, non descellés, non utilisés). Les frais de retour sont remboursés au Client dans la limite de 6 € TTC par commande retournée, sur présentation du justificatif d'envoi, et intégralement en cas de produit défectueux ou d'erreur d'expédition imputable à Onaé.": "to return the products in their original condition (packaging intact, sealed and unused). Return postage is reimbursed up to €6 including VAT per returned order upon proof of postage, and in full if a product is defective or the return is due to an error by Onaé.",
  "Le remboursement est effectué dans un délai de": "Refunds are made within",
  "à compter de la réception des produits retournés ou de la preuve de leur expédition (le premier des deux termes étant retenu). Il est réalisé sur le même moyen de paiement que celui utilisé lors de la commande, sauf accord exprès du Client pour un autre mode.": "of receiving the returned products or proof that they have been sent, whichever occurs first. Refunds are made using the same payment method as the original order, unless the Customer expressly agrees to another method.",
  "Onaé se réserve le droit de déduire du remboursement toute dépréciation constatée résultant de manipulations non nécessaires à l'évaluation du produit.": "Onaé reserves the right to deduct any loss in value resulting from handling beyond what is necessary to assess the product.",
  "Pour renvoyer un produit, contactez notre service client au préalable afin d'obtenir les instructions de retour et une étiquette de suivi. Adresse de retour communiquée après confirmation de prise en charge.": "Please contact our customer service team before returning a product to receive return instructions and a tracked return label. The return address will be provided once the return has been approved.",
  "Indépendamment du droit de rétractation, les produits bénéficient des garanties légales suivantes, conformément au droit français :": "In addition to the right to cancel, products benefit from the following statutory guarantees under French law:",
  "Articles L.217-4 et suivants du Code de la consommation": "Articles L.217-4 et seq. of the French Consumer Code",
  "Garantie de conformité": "Legal guarantee of conformity",
  "Le vendeur est tenu de livrer un bien conforme au contrat. En cas de défaut de conformité, le Client dispose de": "The Seller must supply goods that conform to the contract. In the event of a lack of conformity, the Customer has",
  "à compter de la livraison pour agir. Le remplacement ou le remboursement est sans frais pour le Client.": "from delivery to take action. Replacement or a refund is provided free of charge.",
  "Articles 1641 et suivants du Code civil": "Articles 1641 et seq. of the French Civil Code",
  "Garantie des vices cachés": "Guarantee against hidden defects",
  "Onaé répond des vices cachés rendant le produit impropre à son usage prévu. Le Client dispose de": "Onaé is liable for hidden defects that make a product unfit for its intended use. The Customer has",
  "à compter de la découverte du vice pour agir. Il peut choisir la résolution de la vente ou une réduction du prix.": "from discovery of the defect to take action. The Customer may choose to cancel the sale or obtain a price reduction.",
  "Ces garanties ne couvrent pas les défauts résultant d'une utilisation anormale, d'une mauvaise conservation ou du non-respect des précautions d'utilisation figurant sur l'emballage.": "These guarantees do not cover defects resulting from improper use, unsuitable storage or failure to follow the precautions stated on the packaging.",
  "Garantie commerciale « Satisfait ou remboursé 30 jours »": "30-day money-back commercial guarantee",
  "En complément du droit de rétractation et des garanties légales, qu'elle ne remplace pas, Onaé offre une garantie commerciale gratuite : le Client dispose d'un délai de": "In addition to (and without replacing) the statutory right to cancel and legal guarantees, Onaé offers a free commercial guarantee: the Customer has",
  "à compter de la réception de sa commande pour retourner un produit acheté sur onaeparis.fr qui ne lui convient pas, sans avoir à justifier de motif, et en obtenir le remboursement. Il en informe Onaé via le formulaire de contact ou à contact@onaeparis.fr en indiquant son numéro de commande et le produit concerné.": "from receipt of the order to return a product purchased at onaeparis.fr that they are not satisfied with, without giving a reason, and receive a refund. The Customer must notify Onaé using the contact form or at contact@onaeparis.fr, stating the order number and product concerned.",
  "Le produit doit être retourné": "The product must be returned",
  "non ouvert, non utilisé, scellé intact et dans son emballage d'origine": "unopened, unused, with the seal intact and in its original packaging",
  ": les produits descellés ou ouverts ne peuvent être repris pour des raisons d'hygiène et de protection de la santé (article L.221-28 du Code de la consommation). Le remboursement porte sur le prix effectivement payé pour ce produit (pour un produit acheté dans un duo, un rituel, une routine ou une box, sa quote-part du prix payé, après remises), hors frais de livraison, et intervient sous 14 jours à compter de la réception du retour, par le même moyen de paiement. Les frais de retour sont remboursés au Client dans la limite de 6 € TTC par commande retournée, sur présentation du justificatif d'envoi (intégralement en cas de produit défectueux ou d'erreur imputable à Onaé). La garantie ne s'applique pas aux cartes cadeau.": ": opened or unsealed products cannot be accepted for hygiene and health-protection reasons (Article L.221-28 of the French Consumer Code). The refund is based on the amount actually paid for the product (for a product purchased in a duo, ritual, routine or gift set, this is its share of the discounted price), excluding delivery charges, and is issued within 14 days of receipt of the return using the original payment method. Return postage is reimbursed up to €6 including VAT per returned order upon proof of postage (in full if the product is defective or the error is attributable to Onaé). This guarantee does not apply to gift cards.",
  "Onaé s'engage à respecter toutes les obligations réglementaires applicables aux produits cosmétiques dans l'Union européenne (règlement CE n° 1223/2009) et au Royaume-Uni. Chaque soin fait l'objet d'une évaluation de sécurité par un professionnel qualifié et est notifié sur le portail CPNP avant sa mise sur le marché.": "Onaé undertakes to comply with all regulatory requirements applicable to cosmetic products in the European Union (Regulation (EC) No 1223/2009) and the United Kingdom. Each product undergoes a safety assessment by a qualified professional and is notified on the CPNP portal before being placed on the market.",
  "La responsabilité d'Onaé ne saurait être engagée pour :": "Onaé cannot be held liable for:",
  "les réactions cutanées liées à une sensibilité individuelle ou à une allergie à un ingrédient mentionné dans la liste INCI du produit ;": "skin reactions resulting from individual sensitivity or an allergy to an ingredient listed in the product's INCI list;",
  "une utilisation non conforme aux instructions figurant sur l'emballage ;": "use that does not comply with the instructions on the packaging;",
  "un stockage inapproprié du produit (chaleur excessive, exposition directe au soleil) ;": "improper storage of the product (excessive heat or direct sunlight);",
  "des interruptions du site liées à des maintenances, des cyberattaques ou des cas de force majeure ;": "website interruptions due to maintenance, cyberattacks or events of force majeure;",
  "des dommages indirects ou immatériels.": "indirect or non-material loss.",
  "En cas de doute sur la tolérance d'un produit, nous vous recommandons de réaliser un test sur une petite zone de peau 24 heures avant la première utilisation et de consulter un dermatologue en cas de réaction.": "If you are unsure how your skin will tolerate a product, we recommend testing it on a small area of skin 24 hours before first use and consulting a dermatologist if a reaction occurs.",
  "Dans le cadre de la commande, Onaé collecte les données strictement nécessaires à son traitement : nom et prénom, adresse postale, adresse e-mail et numéro de téléphone. Ces données sont traitées conformément au Règlement général sur la protection des données (RGPD) et à la loi Informatique et Libertés.": "To process an order, Onaé collects only the data strictly necessary: first and last name, postal address, email address and telephone number. This data is processed in accordance with the General Data Protection Regulation (GDPR) and French data protection law.",
  "Vos données ne sont transmises qu'aux prestataires nécessaires à l'exécution de la commande (transporteur, solution de paiement Stripe). Elles ne sont jamais revendues à des tiers à des fins commerciales.": "Your data is shared only with service providers needed to fulfil the order (the carrier and Stripe, our payment provider). It is never sold to third parties for marketing purposes.",
  "Vous disposez d'un droit d'accès, de rectification, d'effacement et de portabilité. Pour l'exercer, écrivez à": "You have the right to access, correct, erase and port your personal data. To exercise these rights, contact us at",
  "Pour toute information sur la protection de vos données, consultez nos": "For more information about how we protect your personal data, please read our",
  "En cas de litige, le Client est invité à contacter en premier lieu le service client d'Onaé à": "In the event of a dispute, the Customer should first contact Onaé customer service at",
  "Une réponse est apportée dans les": "We aim to respond within",
  "jours ouvrés": "business days",
  "Onaé s'engage à rechercher une solution amiable à tout différend.": "Onaé will seek an amicable solution to any dispute.",
  "Conformément aux articles L.611-1 et suivants du Code de la consommation, le Client peut recourir gratuitement à un médiateur de la consommation en cas d'échec de la réclamation directe :": "Under Articles L.611-1 et seq. of the French Consumer Code, if the direct complaint does not resolve the matter, the Customer may refer the dispute free of charge to a consumer mediator:",
  "Centre de la Médiation de la Consommation": "Consumer Mediation Centre",
  "La Commission européenne met également à disposition une plateforme de résolution en ligne des litiges (plateforme RLL) :": "The European Commission also provides an Online Dispute Resolution (ODR) platform:",
  "Les présentes CGV sont régies par le": "These Terms are governed by",
  "droit français": "French law",
  "Elles sont rédigées en langue française. En cas de traduction, seule la version française fait foi.": "These Terms are drafted in French. If a translation is provided, only the French version is legally binding.",
  "En cas de litige non résolu par voie amiable ou par médiation, les tribunaux français seront compétents, sous réserve des règles de compétence impératives applicables aux consommateurs.": "If a dispute cannot be resolved amicably or through mediation, the French courts will have jurisdiction, subject to mandatory consumer jurisdiction rules.",
  "Onaé se réserve le droit de modifier les présentes CGV à tout moment. Les CGV applicables sont celles en vigueur à la date de la commande, telles qu'accessibles sur le site à cette date.": "Onaé reserves the right to amend these Terms at any time. The applicable Terms are those in force on the date the order is placed and available on the website on that date.",
  "Pour toute question relative aux présentes CGV, contactez notre service client à": "For any questions about these Terms, please contact our customer service team at",
  "Notre équipe répond personnellement à chaque demande, du lundi au vendredi. Nous nous engageons à vous répondre dans les 5 jours ouvrés.": "Our team responds personally to every enquiry, Monday to Friday. We aim to reply within 5 business days.",
  "Une question sur": "Questions about",
  "votre commande&nbsp;?": "your order?",
  "Livraison et retours : délais, tarifs, pays": "Delivery & Returns: Times, Costs and Destinations",
  "Vos soins sont préparés avec attention dès votre commande, puis expédiés dans un emballage soigné. Et si un soin ne vous convient pas, notre garantie Satisfait ou remboursé vous laisse 30 jours pour nous le retourner, au lieu des 14 jours légaux.": "Your products are carefully prepared as soon as you place your order and dispatched in protective packaging. If a product is not right for you, our 30-day money-back guarantee gives you longer to return it than the statutory 14-day period.",
  "De notre atelier": "From our workshop",
  "à votre salle de bain": "to your bathroom",
  "Votre commande": "Your order",
  "Vous recevez immédiatement un e-mail de confirmation récapitulant vos soins.": "You will immediately receive an email confirming your order and listing your products.",
  "Préparation &amp; expédition": "Preparation & dispatch",
  "Préparation & expédition": "Preparation & dispatch",
  "Vos soins sont préparés et emballés avec soin, puis remis au transporteur. Un e-mail vous transmet votre numéro de suivi.": "Your products are carefully prepared and packed before being handed to the carrier. We will email you a tracking number.",
  "Réception": "Delivery",
  "Votre colis vous est livré en France métropolitaine (5 à 10 jours ouvrés dans le reste de l’Union européenne, en Suisse et à Monaco ; 7 à 15 jours ouvrés au Royaume-Uni, aux États-Unis, à Hong Kong et en Norvège). Il ne vous reste plus qu'à commencer votre rituel.": "Your parcel is delivered in metropolitan France (5 to 10 business days elsewhere in the European Union, Switzerland and Monaco; 7 to 15 business days in the United Kingdom, the United States, Hong Kong and Norway). Then you can begin your ritual.",
  "Destination": "Destination",
  "Montant de la commande": "Order value",
  "Frais de livraison": "Delivery charges",
  "France, Union européenne, Suisse, Monaco": "France, European Union, Switzerland and Monaco",
  "Toutes les commandes": "All orders",
  "Nous livrons la France métropolitaine et les 26 autres pays de l’Union européenne (Allemagne, Autriche, Belgique, Bulgarie, Chypre, Croatie, Danemark, Espagne, Estonie, Finlande, Grèce, Hongrie, Irlande, Italie, Lettonie, Lituanie, Luxembourg, Malte, Pays-Bas, Pologne, Portugal, République tchèque, Roumanie, Slovaquie, Slovénie, Suède), ainsi que la Suisse, Monaco, le Royaume-Uni, les États-Unis, Hong Kong et la Norvège. Délais : 2 à 3 jours ouvrés en France, 5 à 10 jours ouvrés dans le reste de l’Union européenne, en Suisse et à Monaco, 7 à 15 jours ouvrés au Royaume-Uni, aux États-Unis, à Hong Kong et en Norvège. Hors Union européenne (Suisse, Royaume-Uni, États-Unis, Hong Kong, Norvège), des droits de douane ou taxes locales peuvent être demandés à la réception, à la charge du destinataire.": "We deliver to metropolitan France and the other 26 EU countries (Austria, Belgium, Bulgaria, Croatia, Cyprus, Czech Republic, Denmark, Estonia, Finland, Germany, Greece, Hungary, Ireland, Italy, Latvia, Lithuania, Luxembourg, Malta, the Netherlands, Poland, Portugal, Romania, Slovakia, Slovenia, Spain and Sweden), as well as Switzerland, Monaco, the United Kingdom, the United States, Hong Kong and Norway. Delivery times: 2 to 3 business days in France; 5 to 10 business days elsewhere in the EU, Switzerland and Monaco; and 7 to 15 business days in the United Kingdom, the United States, Hong Kong and Norway. Customs duties or local taxes may be payable on delivery outside the EU (Switzerland, the United Kingdom, the United States, Hong Kong and Norway) and are the recipient's responsibility.",
  "la TVA britannique est comprise dans le prix affiché pour les commandes jusqu'à 135 £ — vous n'avez rien à régler à la livraison. Au-delà de ce montant, la TVA et les éventuels droits sont perçus à l'arrivée. Le pays de livraison se choisit dans le panier. Les DROM-COM arrivent bientôt.": "UK VAT is included in the displayed price for orders up to £135, so there is nothing to pay on delivery. Above this amount, VAT and any applicable duties are collected on arrival. Select your delivery country in your shopping bag. French overseas territories are not yet served.",
  "Notre garantie": "Our guarantee",
  "Satisfait ou": "Money-back",
  "remboursé, 30 jours": "guarantee, 30 days",
  "La loi vous donne 14 jours pour changer d'avis : nous vous en offrons": "The law gives you 14 days to change your mind; we give you",
  ". Si un soin ne vous convient pas, renvoyez-le dans son emballage d'origine,": ". If a product is not right for you, return it in its original packaging,",
  "non ouvert": "unopened",
  ", et nous vous remboursons, sans avoir à vous justifier.": ", and we will refund you without requiring a reason.",
  "Prévenez-nous": "Let us know",
  "Dans les 30 jours suivant la réception, envoyez-nous votre numéro de commande et le soin concerné via": "Within 30 days of delivery, send us your order number and the product concerned using",
  "notre formulaire": "our contact form",
  "ou à contact@onaeparis.fr.": "or email contact@onaeparis.fr.",
  "Renvoyez le soin": "Return the product",
  "Retournez-le non ouvert, scellé intact, dans son emballage d'origine et soigneusement protégé, avec le transporteur de votre choix. Gardez votre justificatif d'envoi.": "Return the product unopened, with its seal intact and in its original packaging, protected carefully using a carrier of your choice. Keep your proof of postage.",
  "On vous rembourse": "We'll refund you",
  "Le prix du soin et vos frais de retour (jusqu'à 6 €) vous sont remboursés sous 14 jours après réception du retour, par le même moyen de paiement.": "The product price and return postage (up to €6) will be refunded within 14 days of receipt of the return, using the original payment method.",
  "Garantie commerciale sur les commandes passées sur onaeparis.fr, hors cartes cadeau. Pour des raisons d'hygiène et de protection de la santé, les produits ouverts ou dont le scellé a été retiré ne peuvent pas être repris (article L221-28 du Code de la consommation). Pour un soin acheté dans un duo, un rituel ou une routine, nous remboursons sa part du prix payé. Les frais de retour vous sont remboursés jusqu'à 6 € (intégralement en cas de produit abîmé, défectueux ou d'erreur de notre part), sur présentation du justificatif d'envoi. Cette garantie s'ajoute à votre droit de rétractation et aux garanties légales, sans les remplacer.": "This commercial guarantee applies to orders placed at onaeparis.fr and excludes gift cards. For hygiene and health-protection reasons, opened products or products with a removed seal cannot be returned (Article L221-28 of the French Consumer Code). For a product purchased in a duo, ritual or routine, we refund its share of the price paid. Return postage is reimbursed up to €6 (in full if the product is damaged or defective, or if the error is ours), upon proof of postage. This guarantee is in addition to your statutory cancellation rights and legal guarantees and does not replace them.",
  "Vous disposez d'un délai de 14 jours à compter de la réception de votre commande pour exercer votre droit de rétractation, sans avoir à vous justifier.": "You have 14 days from receipt of your order to exercise your statutory right to cancel without giving a reason.",
  "Dans les 14 jours suivant la réception, informez notre service client de votre décision, au moyen du formulaire ci-dessous ou de toute déclaration claire.": "Within 14 days of delivery, notify our customer service team of your decision using the form below or another clear statement.",
  "Retournez les produits concernés dans les 14 jours suivant votre demande, dans leur emballage d'origine et soigneusement protégés.": "Return the relevant products within 14 days of notifying us, in their original packaging and carefully protected.",
  "Nous vous remboursons dans les 14 jours suivant votre demande, par le même moyen de paiement. Le remboursement peut être différé jusqu'à la réception des produits.": "We will refund you within 14 days of your request using the original payment method. The refund may be withheld until we receive the returned products.",
  "Ce que nous pouvons reprendre": "What we can accept",
  "Ce que nous ne pouvons pas reprendre": "What we cannot accept",
  "Les produits non ouverts, dans leur emballage d'origine": "Products that are unopened and in their original packaging",
  "Les produits dont le scellé de protection est intact": "Products with their protective seal intact",
  "Les produits renvoyés complets, avec leurs accessoires": "Products returned complete with all accessories",
  "Les produits ouverts ou dont le scellé a été retiré : pour des raisons d'hygiène et de protection de la santé, ils sont exclus du droit de rétractation (article L221-28 du Code de la consommation)": "Opened products or products with a removed seal: for hygiene and health-protection reasons, these are excluded from the right to cancel (Article L221-28 of the French Consumer Code).",
  "Les frais de retour vous sont remboursés jusqu'à 6 €, sur présentation du justificatif d'envoi (intégralement en cas de produit abîmé, défectueux ou d'erreur de notre part).": "Return postage is reimbursed up to €6 upon proof of postage (in full if the product is damaged or defective, or if the error is ours).",
  "Colis abîmé, produit défectueux ou erreur": "Damaged parcel, defective product or order error",
  "Nous nous en": "We'll take",
  "occupons": "care of it",
  "Si votre colis arrive endommagé, si un produit présente un défaut ou si vous avez reçu un soin qui ne correspond pas à votre commande,": "If your parcel arrives damaged, a product is defective or you receive an item that does not match your order,",
  "contactez notre service client": "contact our customer service team",
  "en joignant une photo du colis et du produit.": "and include a photo of the parcel and product.",
  "Nous vous proposons alors le remplacement du produit ou son remboursement, frais de retour inclus.": "We will then offer a replacement or a refund, including return postage.",
  "Vous bénéficiez par ailleurs de la garantie légale de conformité (articles L217-3 et suivants du Code de la consommation) et de la garantie des vices cachés (articles 1641 et suivants du Code civil).": "You are also covered by the statutory guarantee of conformity (Articles L217-3 et seq. of the French Consumer Code) and the guarantee against hidden defects (Articles 1641 et seq. of the French Civil Code).",
  "Formulaire de rétractation": "Cancellation form",
  "Un modèle": "A template",
  "prêt à l'emploi": "ready to use",
  "Vous pouvez utiliser ce modèle, ou nous adresser toute autre déclaration dénuée d'ambiguïté exprimant votre volonté de vous rétracter. Copiez-le, complétez-le, puis envoyez-le à notre service client.": "You may use this template or send us any other clear statement expressing your wish to cancel. Copy it, complete it and send it to our customer service team.",
  "Copier le modèle": "Copy template",
  "À l'attention d'Onaé — Service client Je vous notifie par la présente ma rétractation du contrat portant sur la vente du ou des produits ci-dessous : Produit(s) : …………………………………………… Commandé(s) le : ……………… / Reçu(s) le : ……………… Numéro de commande : …………………………… Nom et prénom : …………………………………… Adresse : ……………………………………………… Date : ……………… Signature (en cas d'envoi papier) : ………………": "To: Onaé — Customer Service. I hereby notify you that I am cancelling the contract for the sale of the product(s) listed below: Product(s): ……………………………………… Ordered on: ……………… / Received on: ……………… Order number: …………………………… Full name: …………………………………… Address: ……………………………………………… Date: ……………… Signature (for postal notices): ………………",
  "Questions fréquentes": "Frequently asked questions",
  "Tout ce qu'il faut": "Everything you",
  "savoir": "need to know",
  "Comment suivre ma commande ?": "How can I track my order?",
  "Dès l'expédition de votre colis, vous recevez un e-mail contenant votre numéro de suivi. Il vous permet de suivre votre livraison étape par étape.": "As soon as your parcel is dispatched, you will receive an email with your tracking number so you can follow its progress.",
  "Ma commande est-elle expédiée le week-end ?": "Are orders dispatched at weekends?",
  "Les commandes sont préparées et expédiées les jours ouvrés. Une commande passée le week-end ou un jour férié part le jour ouvré suivant.": "Orders are prepared and dispatched on business days. Orders placed at weekends or on public holidays are dispatched on the next business day.",
  "Puis-je modifier ou annuler ma commande ?": "Can I change or cancel my order?",
  "Contactez notre service client au plus vite : tant que votre colis n'a pas été remis au transporteur, nous faisons notre possible pour modifier ou annuler votre commande.": "Please contact our customer service team as soon as possible. We will do our best to amend or cancel your order while the parcel has not yet been handed to the carrier.",
  "J'ai ouvert un produit qui ne me convient pas, puis-je le retourner ?": "I opened a product and it is not right for me. Can I return it?",
  "Pour des raisons d'hygiène et de protection de la santé, un produit ouvert ou dont le scellé a été retiré ne peut pas être repris (article L221-28 du Code de la consommation). Un soin non ouvert peut en revanche nous être retourné pendant 30 jours grâce à notre garantie Satisfait ou remboursé. En cas de réaction ou de défaut, contactez notre service client : nous étudierons votre situation avec attention.": "For hygiene and health-protection reasons, opened products or products with a removed seal cannot be returned (Article L221-28 of the French Consumer Code). Unopened products may be returned within 30 days under our money-back guarantee. If you experience a reaction or find a defect, please contact our customer service team so we can review your situation.",
  "Quel est le délai de remboursement ?": "How long do refunds take?",
  "Au plus tard 14 jours après votre demande de rétractation, par le même moyen de paiement que celui utilisé pour la commande. Nous pouvons différer le remboursement jusqu'à la réception des produits retournés.": "No later than 14 days after your cancellation request, using the same payment method as your order. We may delay the refund until we receive the returned products.",
  "Les frais de livraison me sont-ils remboursés ?": "Are my original delivery charges refunded?",
  "Oui : en cas de rétractation portant sur toute la commande, les frais de livraison initiaux vous sont remboursés, sur la base de la livraison standard. Les frais de retour vous sont remboursés jusqu'à 6 € (intégralement en cas de produit abîmé, défectueux ou d'erreur de notre part), sur présentation du justificatif d'envoi.": "Yes. If you cancel the entire order, the original delivery charges are refunded at the standard delivery rate. Return postage is reimbursed up to €6 (in full if the product is damaged or defective, or if the error is ours), upon proof of postage.",
  "Envie de commencer": "Ready to begin",
  "votre rituel&nbsp;?": "your ritual?",
  "Livraison offerte en France et en Europe, expédition sous 24 h ouvrées.": "Free delivery in France and Europe; dispatched within 24 business hours.",
  "Découvrir nos soins": "Discover our products",
  "Votre commande a bien été enregistrée. Un e-mail de confirmation vous sera envoyé prochainement.": "Your order has been recorded. A confirmation email will be sent shortly.",
  "Les présentes CGV": "These Terms"
});
  Object.assign(DICT, {"Conditions":"Terms and","Générales":"Conditions","de Vente":"of Sale","&amp; retours":"&amp; Returns","Mentions légales et confidentialité | Onaé":"Legal Notice & Privacy | Onaé"});
  Object.assign(DICT, {
  "Bienvenue dans la lettre Onaé ✦": "Welcome to the Onaé letter ✦",
  "Conseils de soin, nouveautés et avant-premières : vous êtes des nôtres.": "Skincare tips, new launches and early access: you are part of the circle.",
  "Bienvenue dans le cercle Onaé.": "Welcome to the Onaé circle.",
  "Merci de nous rejoindre. Vous recevrez nos conseils de soin, nos nouveautés en avant-première et nos offres exclusives, sans jamais encombrer votre boîte.": "Thank you for joining us. You will receive skincare tips, early access to new launches and exclusive offers, without cluttering your inbox.",
  "Pour bien commencer": "A few ways to get started",
  "3 soins choisis par vous, rangés dans le bon ordre, à −20 %.": "Choose 3 products, get them in the right order, and save 20% on your routine.",
  "Quelques questions pour trouver vos soins.": "Answer a few questions to find the right products for you.",
  "Nos conseils d'experts, ingrédient par ingrédient.": "Expert advice, ingredient by ingredient.",
  "Vous êtes sur la liste · Onaé Makeup ✦": "You're on the list · Onaé Makeup ✦",
  "Le lancement de la BB Crème aux Peptides vous sera annoncé en avant-première.": "You'll be among the first to hear when the Peptide BB Cream launches.",
  "Onaé Makeup · Liste d'attente": "Onaé Makeup · Waiting list",
  "Vous l'essaierez avant tout le monde.": "You'll be among the first to try it.",
  "C'est noté : vous êtes sur la liste d'attente de la": "You're on the waiting list for the",
  "le soin qui maquille.": "the skincare product that gives you coverage.",
  "Le jour du lancement, vous recevrez un e-mail en avant-première, avant tout le monde.": "On launch day, you'll receive an email before anyone else.",
  "En attendant, préparez votre peau : un teint unifié commence toujours par une peau bien soignée.": "In the meantime, get your skin ready: an even-looking complexion starts with well-cared-for skin.",
  "Préparer ma peau": "Get my skin ready",
  "Vous êtes sur la liste · Onaé Homme": "You're on the list · Onaé Men",
  "Le lancement de la Crème contour des yeux 3 en 1 vous sera annoncé en avant-première.": "You'll be among the first to hear when the 3-in-1 eye cream launches.",
  "Onaé Homme · Liste d'attente": "Onaé Men · Waiting list",
  "pour Hommes": "for Men",
  "Le jour du lancement, un seul e-mail, en avant-première.": "On launch day, you'll receive one email with early access.",
  "En attendant, quelques soins de la Maison ont déjà trouvé leur place dans les salles de bain masculines.": "In the meantime, some of the Maison's skincare essentials are already part of men's bathroom routines.",
  "Découvrir Onaé Homme": "Discover Onaé Men",
  "Votre code −10 % est arrivé ✦": "Your 10% welcome code is here ✦",
  "Votre cadeau de bienvenue": "Your welcome gift",
  "−10 % sur votre première commande.": "10% off your first order.",
  "Comme promis, voici votre code personnel. Il s'applique automatiquement à votre panier sur ce navigateur ; ailleurs, saisissez-le dans « Code avantage ».": "As promised, here is your personal code. It is applied automatically to your bag in this browser; elsewhere, enter it in the “Discount code” field.",
  "Vous êtes aussi membre": "You are also a member of",
  "50 éclats vous attendent déjà, et chaque commande vous en rapporte de nouveaux.": "50 points are already waiting for you, and every order earns you more.",
  "Valable 7 jours": "Valid for 7 days",
  "1re commande": "First order",
  "hors routine sur mesure (déjà à −20 %)": "excluding custom routines (already 20% off)",
  "Utiliser mon code": "Use my code",
  "Bienvenue dans Onaé Privilège ✦ 50 éclats offerts": "Welcome to Onaé Rewards ✦ 50 points as a gift",
  "Vos 50 premiers éclats vous attendent. 100 éclats = 5 € offerts.": "Your first 50 points are waiting. 100 points = €5 off.",
  "Onaé Privilège": "Onaé Rewards",
  "Bienvenue dans le cercle.": "Welcome to the circle.",
  "Votre carte Rose est active : 100 éclats = 5 € offerts, et ils comptent double le mois de votre anniversaire.": "Your Rose card is active: 100 points = €5 off, and points are doubled during your birthday month.",
  "Votre carte": "Your card",
  "Votre carte Rose": "Your Rose card",
  "Votre carte Rose est active et": "Your Rose card is active and",
  "vos 50 premiers éclats y sont déjà crédités.": "your first 50 points have already been added.",
  "À chaque commande, vos soins vous rapportent de quoi vous offrir les suivants.": "Every order earns points towards your next products.",
  "50 éclats offerts. 1 € = 1 éclat. 100 éclats = 5 €, 200 = 12 €, 400 = 30 €.": "50 points as a gift. €1 = 1 point. 100 points = €5, 200 = €12, 400 = €30.",
  "100 éclats": "100 points",
  "200 éclats": "200 points",
  "400 éclats": "400 points",
  "5 € offerts": "€5 off",
  "12 € offerts": "€12 off",
  "30 € offerts": "€30 off",
  "1 € = 1 éclat, davantage aux paliers Nacre et Écrin · éclats doublés le mois de votre anniversaire.": "€1 = 1 point, with higher rates at Pearl and Keepsake tiers · points are doubled during your birthday month.",
  "Je fais grandir mes éclats": "Earn more points",
  "Bienvenue chez Onaé ✦ confirmez votre adresse": "Welcome to Onaé ✦ confirm your email address",
  "Votre espace est prêt. Une dernière étape : confirmez votre adresse (lien valable 48 h).": "Your account is ready. One last step: confirm your email address (link valid for 48 hours).",
  "Votre espace Onaé": "Your Onaé account",
  "Votre espace": "Your account",
  "est prêt.": "is ready.",
  "Bienvenue dans la Maison Onaé. Vos commandes, leur suivi et votre": "Welcome to Onaé. Your orders, tracking information and",
  "Guide Beauté offert": "complimentary Beauty Guide",
  "dès votre première commande vous attendent dans votre espace.": "from your first order are waiting in your account.",
  "Une dernière étape": "One last step",
  "Confirmez votre adresse :": "Confirm your email address:",
  "Confirmez votre adresse,": "Confirm your email address,",
  "c'est tout.": "that's all.",
  "Elle sécurise votre compte et y rattache vos commandes et vos éclats Onaé Privilège. Le lien est valable 48 heures.": "This secures your account and links your orders and Onaé Rewards points to it. The link is valid for 48 hours.",
  "Confirmer mon adresse": "Confirm my email address",
  "Livraison offerte en France et en Europe": "Free delivery in France and Europe",
  "Bombe de bain offerte": "Complimentary bath bomb",
  "Merci pour votre commande": "Thank you for your order",
  "Trois soins. Trois gestes. Trois minutes.": "Three products. Three steps. Three minutes.",
  "Le rituel des peaux en burn-out, matin et soir.": "A ritual for stressed-out skin, morning and evening.",
  "Chez Onaé, vous profitez": "At Onaé, you always enjoy",
  "toujours de :": "these benefits:",
  "Livraison offerte": "Free delivery",
  "en France et": "in France and",
  "partout en Europe": "throughout Europe",
  "offerte dans": "included with",
  "chaque commande": "every order",
  "30 pages offertes": "30 complimentary pages",
  "dès la 1re commande": "with your first order",
  "Notre n°1 ✦ le soin signature": "Our No. 1 ✦ our signature product",
  "Le Sérum Anti-âge": "The Anti-Ageing Serum",
  "aux Peptides": "with Peptides",
  "Une texture qui fond, une peau qui paraît plus lisse, plus repulpée, plus reposée. Celui par lequel tout commence.": "A melting texture and skin that looks smoother, plumper and more rested. This is where it all begins.",
  "Je le découvre": "Discover it",
  "Votre rituel, en vrai": "Your ritual, in real life",
  "Votre peau,": "Your skin,",
  "semaine après semaine.": "week after week.",
  "Rien n'arrive par hasard : chaque étape prépare la suivante. Voici ce qu'ont constaté les personnes qui ont testé le Sérum aux Peptides.": "Results do not happen by chance: each step prepares the next. Here is what people who tested the Peptide Serum noticed.",
  "Jour 1 · Le premier geste": "Day 1 · The first step",
  "Un moment rien qu'à vous.": "A moment just for you.",
  "Une goutte, trois pressions du bout des doigts : la texture fond, la peau est souple et confortable. La tension de la journée retombe d'un cran.": "One drop, three gentle presses with your fingertips: the texture melts in, leaving skin supple and comfortable. Let the tension of the day ease away.",
  "Semaine 3 · Les premiers effets": "Week 3 · First results",
  "Ça se voit déjà.": "You can already see a difference.",
  "des participants au test constatent une amélioration visible de leur peau.": "of test participants notice a visible improvement in their skin.",
  "Mois 2 · Le rituel installé": "Month 2 · Your ritual is established",
  "Une peau qui paraît plus lisse et plus ferme.": "Skin that looks smoother and firmer.",
  "des participants au test constatent une amélioration visible après 2 mois de régularité.": "of test participants notice a visible improvement after 2 months of regular use.",
  "Résultats d'auto-évaluation du test d'usage. Les résultats peuvent varier d'une personne à l'autre.": "Results from the product-use self-assessment. Results may vary from person to person.",
  "Découvrir le rituel": "Discover the ritual",
  "Les chouchous du moment": "Current favourites",
  "On est là": "We're here",
  "pour vous.": "for you.",
  "Vous hésitez entre deux soins, vous voulez savoir par où commencer ? Répondez simplement à cet e-mail : une vraie personne de l'équipe vous répond. Ou laissez-vous guider en 2 minutes.": "Not sure which of two products to choose, or where to start? Simply reply to this email and a real member of our team will help. Or let our quiz guide you in 2 minutes.",
  "Faire mon diagnostic": "Take the quiz",
  "Nous écrire": "Email us",
  "« Votre peau est en burn-out ?": "“Is your skin burnt out?",
  "Rendez-lui son équilibre. »": "Help it find its balance.”",
  "L'équipe Onaé": "The Onaé team",
  "Paris · Soins visage, regard &amp; cheveux": "Paris · Face, eye and hair care",
  "Paris · Soins visage, regard & cheveux": "Paris · Face, eye and hair care",
  "Soins visage": "Face care",
  "Regard": "Eye care",
  "Cheveux": "Hair care",
  "Visage": "Face",
  "Livraison en Europe, au Royaume-Uni, aux États-Unis, à Hong Kong et en Norvège.": "Delivery in Europe, the United Kingdom, the United States, Hong Kong and Norway.",
  "Se désinscrire": "Unsubscribe",
  "Vous recevez cet e-mail car": "You are receiving this email because",
  "vous avez commencé une commande sur onaeparis.fr.": "you started an order on onaeparis.fr.",
  "Vous recevez cet e-mail car vous avez demandé votre code de bienvenue sur onaeparis.fr.": "You are receiving this email because you requested your welcome code on onaeparis.fr.",
  "Vous recevez cet e-mail car vous venez de créer votre compte sur onaeparis.fr.": "You are receiving this email because you have just created an account on onaeparis.fr.",
  "Confirmez votre adresse e-mail": "Confirm your email address",
  "pour sécuriser votre espace client : vos commandes et vos éclats Onaé Privilège y sont rattachés.": "to secure your customer account: your orders and Onaé Rewards points are linked to it.",
  "Lien valable 48 heures. Si vous n'êtes pas à l'origine de cette demande, ignorez simplement cet e-mail.": "Link valid for 48 hours. If you did not request this, simply ignore this email.",
  "Le Guide Beauté Onaé": "The Onaé Beauty Guide",
  "Pour toute question": "For any questions",
  "contactez-nous": "contact us"
});
  Object.assign(DICT, {
  "Votre rituel vous attend ✦": "Your routine is waiting for you ✦",
  "Vos soins sont toujours dans votre panier · livraison offerte en France et en Europe · bombe de bain offerte": "Your products are still in your bag · free delivery in France and Europe · complimentary bath bomb",
  "Votre rituel vous attend.": "Your routine is waiting for you.",
  "Bonjour Camille,": "Hello Camille,",
  "Vous avez laissé quelques soins dans votre panier. Nous les avons gardés de côté : il ne reste plus qu'à finaliser votre commande, en un clic.": "You left a few products in your bag. We have kept them for you — simply complete your order in one click.",
  "Retrouver mon panier": "Return to my bag",
  "Votre panier Onaé": "Your Onaé bag",
  "Votre code personnel": "Your personal code",
  "Valable 7 jours, jusqu'au": "Valid for 7 days, until",
  "au lieu de": "instead of",
  "Suivez votre commande": "Track your order",
  "Votre commande est confirmée": "Your order is confirmed",
  "Paiement commencé": "Checkout started",
  "Relancé par e-mail": "Email reminder sent"
});
  Object.assign(DICT, {
  "Notre sérum bestseller": "Our bestselling serum",
  "Peau en burn-out ?": "Is your skin burnt out?",
  "Rendez-lui son éclat.": "Bring back its radiance.",
  "— sérum visage anti-âge aux peptides": "— anti-ageing peptide face serum",
  "Nuits courtes, stress, pollution : quand la peau s'épuise, les traits se marquent. Peptides, acide hyaluronique et antioxydants dans un seul flacon. Deux à trois pressions, matin et soir, pour une peau lissée, repulpée et lumineuse.": "Short nights, stress and pollution can leave their mark on tired-looking skin. Peptides, hyaluronic acid and antioxidants in one bottle. Apply two to three pumps morning and evening for skin that looks smoother, plumper and more radiant.",
  "Notre bestseller": "Our bestseller",
  "Matin &amp; soir": "Morning &amp; evening",
  "Réduit les rides": "Reduces the appearance of wrinkles",
  "Riche en antioxydants": "Rich in antioxidants",
  "Action rajeunissante": "Age-defying action",
  "Améliore l'élasticité": "Improves skin elasticity",
  "Ravive le teint": "Revives radiance",
  "Bienfait 1 / 5": "Benefit 1 of 5",
  "Les traits paraissent lissés, le visage reposé.": "Features look smoother and the face looks more rested.",
  "Notre bestseller · 30 ml": "Our bestseller · 30 ml",
  "Sérum Visage Anti-âge aux Peptides": "Anti-Ageing Peptide Face Serum",
  "Ajouter au panier": "Add to bag",
  "Expédié sous 24 h": "Dispatched within 24 hours",
  "30 jours pour changer d'avis": "30 days to change your mind",
  "Ou la routine complète": "Or choose the complete routine",
  "sérum, crème &amp; contour des yeux": "serum, face cream &amp; eye cream",
  "Les photos où l'on ne se reconnaît plus.": "Photos in which you barely recognise yourself.",
  "Le teint qui ternit, les traits qui se marquent.": "A duller complexion and features that look more pronounced.",
  "Les soins qui promettent tout.": "Skincare products that promise everything.",
  "Et si un seul flacon suffisait à vous retrouver ?": "What if one bottle was all it took to feel like yourself again?",
  "Ce que votre peau va gagner": "What your skin stands to gain",
  "Cinq bienfaits,": "Five benefits,",
  "un seul geste.": "one simple step.",
  "L'hexapeptide-11 et les peptides accompagnent le lissage des rides et ridules.": "Hexapeptide-11 and peptides help improve the appearance of wrinkles and fine lines.",
  "La peau retrouve souplesse et rebond, le visage paraît plus tonique.": "Skin feels more supple and bouncy, while the face looks firmer.",
  "Repulpe et hydrate": "Plumps and hydrates",
  "Deux formes d'acide hyaluronique retiennent l'eau dans la peau : les traits sont lissés, la peau confortable.": "Two forms of hyaluronic acid help retain moisture in the skin, leaving it feeling comfortable and looking smoother.",
  "Vitamines C et E, ginkgo biloba : un bouclier contre les agressions du quotidien.": "Vitamins C and E, plus ginkgo biloba, help protect skin against everyday environmental stressors.",
  "Le teint terne s'illumine, l'éclat revient.": "Dull-looking skin appears brighter and radiance is restored.",
  "Le rituel": "The ritual",
  "Trente secondes.": "Thirty seconds.",
  "Matin et soir.": "Morning and evening.",
  "Sur peau propre": "On clean skin",
  "Le matin et le soir, sur le visage nettoyé et sec.": "Apply morning and evening to a cleansed, dry face.",
  "Deux à trois pressions": "Two to three pumps",
  "Du bout des doigts, tapotez doucement sur l'ensemble du visage et du cou, en évitant le contour des yeux.": "Using your fingertips, gently pat over the face and neck, avoiding the eye area.",
  "Un massage ascendant": "An upward massage",
  "Des mouvements circulaires vers le haut, jusqu'à absorption. Puis votre crème habituelle.": "Massage upwards in circular movements until absorbed, then apply your usual moisturiser.",
  "30 secondes pour vous": "Thirty seconds for you",
  "Ce que vous allez ressentir": "How your skin will feel",
  "Retrouver la peau": "Feel like yourself",
  "qui vous ressemble.": "in your own skin again.",
  "Au réveil": "When you wake up",
  "Un visage reposé, même après une nuit trop courte.": "A rested-looking face, even after a short night.",
  "Le miroir vous renvoie enfin l'image de votre énergie.": "At last, your reflection matches the energy you feel.",
  "En photo": "In photos",
  "Vous ne cherchez plus votre meilleur profil.": "No more searching for your best angle.",
  "Une peau lumineuse, que vous n'avez plus envie de retoucher.": "Radiant-looking skin you no longer feel the need to retouch.",
  "Avec les autres": "Around others",
  "« Tu as changé quelque chose ? »": "“Have you changed something?”",
  "Personne ne sait quoi. Vous, si.": "No one can quite put their finger on it. But you know.",
  "Pour vous": "For you",
  "Le plaisir d'avoir l'air reposé.": "The pleasure of looking well-rested.",
  "Même après une semaine chargée.": "Even after a busy week.",
  "Le choix malin": "The smart choice",
  "Le sérum seul fait déjà beaucoup.": "The serum works beautifully on its own.",
  "La routine fait tout.": "The complete routine takes it further.",
  "Associé à la crème et au contour des yeux aux peptides, votre sérum agit au sein d'une routine complète, pensée pour fonctionner ensemble. Et vous économisez.": "Paired with the peptide face cream and eye cream, your serum becomes part of a complete routine designed to work together. And you save.",
  "Prix de référence": "Reference price",
  "La routine aux peptides": "The peptide routine",
  "économisés, soit −33 %": "saved — that's 33% off",
  "Découvrir la routine complète": "Discover the complete routine",
  "Une formule d'exception": "An exceptional formula",
  "Ce qu'il y a": "What's inside",
  "dans votre flacon.": "your bottle.",
  "Hexapeptide-11 &amp; peptides": "Hexapeptide-11 &amp; peptides",
  "L'actif signature d'Onaé. Ces petites chaînes d'acides aminés accompagnent la fermeté et la souplesse de la peau.": "Onaé's signature active. These short chains of amino acids help support skin firmness and suppleness.",
  "Double acide hyaluronique": "Dual hyaluronic acid",
  "Acide hyaluronique hydrolysé et hyaluronate de sodium : une hydratation qui repulpe et lisse les traits.": "Hydrolysed hyaluronic acid and sodium hyaluronate help hydrate, plump and smooth the look of skin.",
  "Huiles de myrtille &amp; de fraise": "Blueberry &amp; strawberry oils",
  "Des huiles précieuses qui nourrissent la peau et l'aident à rester souple et confortable.": "Nourishing oils that help keep skin supple and comfortable.",
  "Vitamines C &amp; E, ginkgo": "Vitamins C &amp; E, ginkgo",
  "Un trio antioxydant qui protège la peau des agressions du quotidien et ravive l'éclat.": "An antioxidant trio that helps protect skin from everyday environmental stressors and restore radiance.",
  "Formule d'origine naturelle": "Formula of natural origin",
  "Aloe vera bio": "Organic aloe vera",
  "Vegan": "Vegan",
  "Non testé sur les animaux": "Cruelty-free",
  "Marque élaborée en France": "Brand developed in France",
  "Vos questions": "Your questions",
  "Tout ce qu'il faut": "Everything you need",
  "savoir.": "to know.",
  "À partir de quel âge l'utiliser ?": "At what age can I start using it?",
  "Dès l'apparition des premiers signes de l'âge, souvent vers 25 ans, puis à tout âge. Il convient à tous les types de peaux.": "From the first signs of ageing, often around the age of 25, and at any age thereafter. Suitable for all skin types.",
  "Puis-je l'utiliser avec d'autres soins ?": "Can I use it with other skincare products?",
  "Oui : appliquez-le après le nettoyage et avant votre crème. Il s'associe naturellement à la crème et au contour des yeux aux peptides Onaé.": "Yes. Apply it after cleansing and before your moisturiser. It works naturally alongside Onaé's peptide face cream and eye cream.",
  "Convient-il aux peaux sensibles ?": "Is it suitable for sensitive skin?",
  "Sa formule est douce et enrichie en aloe vera bio. En cas de peau très réactive, testez-le d'abord sur une petite zone pendant 24 h.": "Its gentle formula is enriched with organic aloe vera. If your skin is highly reactive, test it on a small area for 24 hours before use.",
  "Quand vais-je recevoir ma commande ?": "When will my order arrive?",
  "Expédition sous 24 h (jours ouvrés), livraison en 2 à 3 jours ouvrés en France métropolitaine. Livraison offerte en France et en Europe.": "Dispatched within 24 business hours and delivered within 2 to 3 business days in metropolitan France. Free delivery in France and Europe.",
  "Et s'il ne me convient pas ?": "What if it isn't right for me?",
  "Notre garantie Satisfait ou remboursé vous laisse 30 jours après réception pour nous retourner votre soin non ouvert, et nous vous remboursons (": "Our money-back guarantee gives you 30 days from delivery to return an unopened product for a refund (",
  "conditions": "terms and conditions",
  "Deux à trois pressions, matin et soir. Et le plaisir de vous retrouver dans le miroir.": "Two to three pumps, morning and evening. And the pleasure of recognising yourself in the mirror."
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
    '/livraison-retours.html', '/cgv.html', '/mentions-legales.html', '/serum-peptides.html', '/contact.html', '/blog.html', '/bar-a-routines.html',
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