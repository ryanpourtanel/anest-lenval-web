/* Généré par scripts/build-pwa.mjs à partir de scripts/pwa/sw.template.js — ne pas modifier à la main. */
/*
 * Service worker d'Anest Lenval (version web installable).
 *
 * Principes :
 *  - Un cache par version de l'application (« anest-lenval-<version> ») : index.html et TOUS les fichiers
 *    JavaScript d'une même version restent ensemble, la page affichée correspond toujours à ses scripts.
 *  - Chaque fichier téléchargé est contrôlé (empreinte SHA-256 calculée à la construction) : pas de copie
 *    périmée ni tronquée dans le cache. Les empreintes vérifiées sont tenues dans un registre propre à chaque
 *    cache (« __anest-empreintes.json »). La réponse du réseau est conservée telle quelle : le navigateur
 *    garde alors la version précompilée des scripts (démarrage plus rapide).
 *  - Installation reprenable : un téléchargement interrompu repart des fichiers déjà en cache.
 *  - Pas d'activation forcée : une nouvelle version attend le prochain lancement de l'application
 *    (ou l'accord de l'utilisateur), une session en cours n'est jamais interrompue. Seule exception : la version
 *    en place ne peut plus s'ouvrir (voir brokenShell).
 *  - Pages de documents et base maladies rares : cache partagé entre versions (« anest-lenval-media »),
 *    téléchargées en arrière-plan après l'installation, avec progression.
 *  - Aucune donnée n'est envoyée : seuls des fichiers de l'application sont lus depuis l'appareil.
 */
'use strict';

const VERSION = "868cd8f7b14ef60d";
const BASE = "/anest-lenval-web";
/** Fichiers de l'application : [chemin, taille en octets, empreinte SHA-256 (16 premiers caractères hexadécimaux)]. */
const CORE = [
  ["/anest-lenval-web/_expo/static/js/web/+not-found-d09be2011f7de2825fbba2213aa2b4a9.js",991,"d9e4aa8572d0d82b"],
  ["/anest-lenval-web/_expo/static/js/web/[calculatorId]-aa2b883acfabf8ca7763f886f3061bc8.js",209,"3b597e44a4b93a98"],
  ["/anest-lenval-web/_expo/static/js/web/[id]-2cfc9b2cecf3ca88a9a29c7309109b3b.js",210,"16cb975a1703f9fe"],
  ["/anest-lenval-web/_expo/static/js/web/[id]-6d099bc73b1b0060b7838a26942beb60.js",210,"81553eb5f533d900"],
  ["/anest-lenval-web/_expo/static/js/web/[id]-a7962af36cca7ffa6cabdef224185d5f.js",210,"170e67f5b5ef0a1d"],
  ["/anest-lenval-web/_expo/static/js/web/[origine]-014b1636a69e97d019c925ec9cbaf916.js",208,"7cf4056d3444e6de"],
  ["/anest-lenval-web/_expo/static/js/web/[sheetId]-580978c4b4039eca49b7ff3e4e897210.js",204,"dbff1eccbc16dae5"],
  ["/anest-lenval-web/_expo/static/js/web/[sheetId]-a069718b254ad1a0376f972e0b91f899.js",347,"2fa8372f53899f72"],
  ["/anest-lenval-web/_expo/static/js/web/[sheetId]-adfc11d30de8d7f28bdf3389f097e04b.js",204,"b51e1094ebf85263"],
  ["/anest-lenval-web/_expo/static/js/web/[sheetId]-ecad1dbbb5812a6df19c924933a0639a.js",204,"33dde07ceccd79f9"],
  ["/anest-lenval-web/_expo/static/js/web/[sheetId]-fe9b6dfd9d0f4da9f7a6275b7c547435.js",204,"0a2dd16a8f03b0c9"],
  ["/anest-lenval-web/_expo/static/js/web/__common-89109e02b2ad090e57b5429d5c8cfd3b.js",3026372,"5a3dd84c3c81366f"],
  ["/anest-lenval-web/_expo/static/js/web/__expo-metro-runtime-bb21d83bfcba176144b133f9db5631d8.js",3812,"ae83720060145231"],
  ["/anest-lenval-web/_expo/static/js/web/_layout-1fcc8e04f3f38cf2de22aff48a7b4569.js",499,"ffcfacfd674b9890"],
  ["/anest-lenval-web/_expo/static/js/web/_layout-208c9f0f0f325b01b56f88b2aff49582.js",574,"8409037f47e12dd2"],
  ["/anest-lenval-web/_expo/static/js/web/_layout-2bc8d579686c19e333e5a3242d7e9e52.js",574,"d01f5e896ea07aef"],
  ["/anest-lenval-web/_expo/static/js/web/_layout-576ae4b41d539ce4b4536ad2eda7edc7.js",529,"f76dbe2f4ae11bb7"],
  ["/anest-lenval-web/_expo/static/js/web/_layout-592529e28fc0f547b8cea5a6b459e496.js",499,"8d692063cb212774"],
  ["/anest-lenval-web/_expo/static/js/web/_layout-7eef09b96c87d9a5e02c04ec1a285e04.js",3279,"c211176a874c1c48"],
  ["/anest-lenval-web/_expo/static/js/web/_layout-c0b1f8ab89fcc35922c65fd937cbc76e.js",5459,"3dab36ee2f17d627"],
  ["/anest-lenval-web/_expo/static/js/web/a-propos-84d666c1cfd8955d58e058c721d15942.js",204,"9cebfde676a694ae"],
  ["/anest-lenval-web/_expo/static/js/web/assistant-3bbae4c6cc0964a98bb5eefac714fe32.js",208,"486514de62ec33d4"],
  ["/anest-lenval-web/_expo/static/js/web/assistant-c3cbf35e422042114d4ecfd64fc81980.js",208,"e9a068afb04a971d"],
  ["/anest-lenval-web/_expo/static/js/web/associees-54dd61b248c1d438f662f3a4d7e1d7ea.js",215,"440d4c12c1a61241"],
  ["/anest-lenval-web/_expo/static/js/web/associees-6714d4ef2a5a9f285b50aef415c7a59a.js",215,"b610bfc06a5b416e"],
  ["/anest-lenval-web/_expo/static/js/web/associees-8a8b5a4727a112cebb736b7adb1f63d7.js",215,"947b2cf9f50f747e"],
  ["/anest-lenval-web/_expo/static/js/web/associees-e509ace1a53cf55ef4999e864c0c9b36.js",215,"e81169de62ddc839"],
  ["/anest-lenval-web/_expo/static/js/web/bibliotheque-557631f79bd3c0385568b012701ab777.js",206,"2144dfbc1e955687"],
  ["/anest-lenval-web/_expo/static/js/web/dechocage-c2e16132912d3ebbb9ebd532c16a0db3.js",2703,"3089a5d661e63353"],
  ["/anest-lenval-web/_expo/static/js/web/entry-1cfc38ff23893ef9e54905b1c98bfcdf.js",1138079,"2f8358eeca83d7b8"],
  ["/anest-lenval-web/_expo/static/js/web/hors-ligne-f9be367eb58ae30fa1ab4ee4f267b51b.js",206,"b8ef8ab960ff8111"],
  ["/anest-lenval-web/_expo/static/js/web/index-0a049ab8fb8d01ac5d683da4630d8e52.js",210,"49d7dfdfda11ebce"],
  ["/anest-lenval-web/_expo/static/js/web/index-1c4268c93f1ddc8db35a19516069bdb8.js",207,"c2c5642fde98f05c"],
  ["/anest-lenval-web/_expo/static/js/web/index-297310be766e64ca49ea53e505bd21b6.js",216,"d879f93833fa40b3"],
  ["/anest-lenval-web/_expo/static/js/web/index-43a96b3e8d71ff07eb09bd8a7e08d357.js",1439,"631c4f05d3f2d11a"],
  ["/anest-lenval-web/_expo/static/js/web/index-45c970b40f09907c505c29ad8ce4aa42.js",264,"02884fa187406b4e"],
  ["/anest-lenval-web/_expo/static/js/web/index-50d78bc4dbe7812ed7b6ac0f42515eb4.js",207,"68ba58d21c736d1d"],
  ["/anest-lenval-web/_expo/static/js/web/index-6f3e199a6322c9427aa8fad41b43ae53.js",207,"dbe4dc07e7d36633"],
  ["/anest-lenval-web/_expo/static/js/web/index-72977891dc80ca09ef142aae1e9fd409.js",16913,"1c8a914651baab07"],
  ["/anest-lenval-web/_expo/static/js/web/index-847e842d1739faff8a706b35d882e062.js",210,"c60469c80ed54170"],
  ["/anest-lenval-web/_expo/static/js/web/index-8db042ec3e7e23a3c6696210424f25b0.js",210,"082a30085e0feac1"],
  ["/anest-lenval-web/_expo/static/js/web/index-917acc0d9e7736d896f54d9b7404a96a.js",216,"cb8f22ba301cc8a4"],
  ["/anest-lenval-web/_expo/static/js/web/index-b4b63b32341cd3df04d83f3d30b77623.js",204,"63c9139f7899eb02"],
  ["/anest-lenval-web/_expo/static/js/web/index-b716ea009a802eda96adbf8589833e5a.js",42541,"499e588382dea0db"],
  ["/anest-lenval-web/_expo/static/js/web/index-bab16c5ce36a1b71007996ed9b0f5c8f.js",208,"d619a1e39968e124"],
  ["/anest-lenval-web/_expo/static/js/web/index-be6649c32dc80e49dde7fc4498575ac5.js",208,"fa137965e943b214"],
  ["/anest-lenval-web/_expo/static/js/web/index-c5e65c1ff436599d563f616c45592202.js",208,"7a3532f694535a4c"],
  ["/anest-lenval-web/_expo/static/js/web/index-c839ee7828561ec1b2ffa124d71400cd.js",207,"f5d81151fc3fbab4"],
  ["/anest-lenval-web/_expo/static/js/web/index-cefc027b39bdace6f4423541803cce6f.js",210,"9f49a57d725fe752"],
  ["/anest-lenval-web/_expo/static/js/web/index-eadbfe9b173faecf2ee9db7650082d05.js",2892,"1443f05666ab5846"],
  ["/anest-lenval-web/_expo/static/js/web/index-f091e78350cc06d0cc659cd86cb4d3dc.js",210,"d29133bfc53f5384"],
  ["/anest-lenval-web/_expo/static/js/web/parametres-9b2817174d7b74a3fb91c40080cea70b.js",207,"243b487a985eea25"],
  ["/anest-lenval-web/_expo/static/js/web/rea-1a0e268ff8825ed3bcf5bfc80d76165e.js",202,"52253f4e58839769"],
  ["/anest-lenval-web/_expo/static/js/web/rea-99d8169471138360c9df65d6124df538.js",202,"032473116b39fe20"],
  ["/anest-lenval-web/_expo/static/js/web/recherche-35256b1f2903380ba159fc4fe6e974f9.js",205,"d0b3f428d4ece4c9"],
  ["/anest-lenval-web/_expo/static/js/web/recherche-3e5bb76a28dd925704e88dbca03313d7.js",205,"9f20c06986cea6aa"],
  ["/anest-lenval-web/_expo/static/js/web/recherche-720041ead9bf8a5f586869d20088cde1.js",205,"d1bdd4bc249fb4da"],
  ["/anest-lenval-web/_expo/static/js/web/recherche-f71c28bd1f2c466e4e1dbf5dcb6de328.js",205,"3a3aefdef72cc834"],
  ["/anest-lenval-web/_expo/static/js/web/telechargement-38cccff92c2dc49756a25ec5583f5c19.js",210,"3748371bdbd28f60"],
  ["/anest-lenval-web/assets/assets/fonts/anest-hyperlegible-400.39b0e111af361892971ae233d0087b86.woff2",16420,"a0509ab9661e511a"],
  ["/anest-lenval-web/assets/assets/fonts/anest-hyperlegible-500.b10dd7a6058b770400737c773455a6e5.woff2",17136,"0b430a1551d38579"],
  ["/anest-lenval-web/assets/assets/fonts/anest-hyperlegible-600.441c888f5e36b778b25bddbe226f0731.woff2",17200,"21f11421a145628c"],
  ["/anest-lenval-web/assets/assets/fonts/anest-hyperlegible-700.530a898728c340992b2f7c80d2a86218.woff2",17196,"d4dc5dc366ad2c13"],
  ["/anest-lenval-web/assets/assets/fonts/anest-hyperlegible-800.0c1fc977457deed9529002f130139683.woff2",16980,"a534fe868f14e292"],
  ["/anest-lenval-web/assets/assets/visuels/alr.dc998d67922605a81157483247564b15.webp",16252,"1c759aa04681c0f3"],
  ["/anest-lenval-web/assets/assets/visuels/calcul.d6c9d22159abe8da792c04c4e253e45c.webp",21158,"a0756d4d8ddf0b1b"],
  ["/anest-lenval-web/assets/assets/visuels/chirurgie.d112633d15372255a8a8e6c76e984264.webp",11954,"20903a5652ea49d5"],
  ["/anest-lenval-web/assets/assets/visuels/chrono.0f0010e1d608722f61dc80343cc2e065.webp",16068,"60ad727eb4d2e7b6"],
  ["/anest-lenval-web/assets/assets/visuels/consultation.d7c124c95b1a5a1aadd20631d588c42d.webp",14480,"9e45952176d1d4e0"],
  ["/anest-lenval-web/assets/assets/visuels/ia.9e163c567fc6051a6f13ab40c4003b6c.webp",18504,"7197787b14bf5a2c"],
  ["/anest-lenval-web/assets/assets/visuels/livres.8174a27aa3cabe889365edcd990b5ceb.webp",18416,"3431cbea042304d2"],
  ["/anest-lenval-web/assets/assets/visuels/materiel.8b3c9bcf13bb0a0eb3d35d2e0fa341d6.webp",23710,"4780b16afe6a432f"],
  ["/anest-lenval-web/assets/assets/visuels/medicaments.68fe62fef5dd68e9ed98c357aa4978cc.webp",14210,"1c8573e3ecea8b51"],
  ["/anest-lenval-web/assets/assets/visuels/neonat.32ab9b67b2f038a4d4fbd9aee19e597a.webp",16198,"a3b11fd81893ea44"],
  ["/anest-lenval-web/assets/assets/visuels/pathologies.50ec9819d279cf3c1dd8f8ca0dd72cce.webp",22776,"974d8a3851c21eb8"],
  ["/anest-lenval-web/assets/assets/visuels/postop.cfd6ea2cfeb25d69857042ed87223c7a.webp",21368,"fcf3c22c0676d6e0"],
  ["/anest-lenval-web/assets/assets/visuels/urgence.208c0600cf385cdfe921847a1b1b7de8.webp",21198,"8438baf5b6eb906d"],
  ["/anest-lenval-web/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/MaterialCommunityIcons.6e435534bd35da5fef04168860a9b8fa.ttf",20144,"6503150a1368c4bd"],
  ["/anest-lenval-web/assets/node_modules/expo-router/assets/arrow_down.017bc6ba3fc25503e5eb5e53826d48a8.png",9456,"6deca32b56b97fa1"],
  ["/anest-lenval-web/assets/node_modules/expo-router/assets/error.d1ea1496f9057eb392d5bbf3732a61b7.png",469,"c15ec72a74d13957"],
  ["/anest-lenval-web/assets/node_modules/expo-router/assets/file.19eeb73b9593a38f8e9f418337fc7d10.png",138,"a69a2edb5b6c60b8"],
  ["/anest-lenval-web/assets/node_modules/expo-router/assets/forward.d8b800c443b8972542883e0b9de2bdc6.png",188,"708a79cf561b8a2a"],
  ["/anest-lenval-web/assets/node_modules/expo-router/assets/pkg.ab19f4cbc543357183a20571f68380a3.png",364,"27f4d229d440925b"],
  ["/anest-lenval-web/assets/node_modules/expo-router/assets/react-navigation/elements/back-icon-mask.0a328cd9c1afd0afe8e3b1ec5165b1b4.png",653,"9adb8c5efca932e2"],
  ["/anest-lenval-web/assets/node_modules/expo-router/assets/react-navigation/elements/back-icon.35ba0eaec5a4f5ed12ca16fabeae451d.png",207,"84cf5eb3b20250f6"],
  ["/anest-lenval-web/assets/node_modules/expo-router/assets/react-navigation/elements/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55.png",220,"d03a5cd7a66ef10c"],
  ["/anest-lenval-web/assets/node_modules/expo-router/assets/react-navigation/elements/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55@2x.png",334,"ab5613d2ce70fa67"],
  ["/anest-lenval-web/assets/node_modules/expo-router/assets/react-navigation/elements/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55@3x.png",502,"c4e54e6a0a7de636"],
  ["/anest-lenval-web/assets/node_modules/expo-router/assets/react-navigation/elements/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55@4x.png",645,"c86bb485eee687e0"],
  ["/anest-lenval-web/assets/node_modules/expo-router/assets/react-navigation/elements/close-icon.808e1b1b9b53114ec2838071a7e6daa7.png",141,"b1bc1810ca23e2c3"],
  ["/anest-lenval-web/assets/node_modules/expo-router/assets/react-navigation/elements/close-icon.808e1b1b9b53114ec2838071a7e6daa7@2x.png",201,"cbdf9213e55f65c4"],
  ["/anest-lenval-web/assets/node_modules/expo-router/assets/react-navigation/elements/close-icon.808e1b1b9b53114ec2838071a7e6daa7@3x.png",266,"d05c9d30d79f45a7"],
  ["/anest-lenval-web/assets/node_modules/expo-router/assets/react-navigation/elements/close-icon.808e1b1b9b53114ec2838071a7e6daa7@4x.png",332,"2325c53a73e54c43"],
  ["/anest-lenval-web/assets/node_modules/expo-router/assets/react-navigation/elements/search-icon.286d67d3f74808a60a78d3ebf1a5fb57.png",928,"5d075e0c287c4f44"],
  ["/anest-lenval-web/assets/node_modules/expo-router/assets/sitemap.412dd9275b6b48ad28f5e3d81bb1f626.png",465,"acf691957a3bcce7"],
  ["/anest-lenval-web/assets/node_modules/expo-router/assets/unmatched.20e71bdf79e3a97bf55fd9e164041578.png",4752,"efc79da3c4c97dfb"],
  ["/anest-lenval-web/favicon.ico",14510,"3c064a16545a3349"],
  ["/anest-lenval-web/icons/apple-touch-icon.png",9005,"248fcaa083e271bd"],
  ["/anest-lenval-web/icons/icon-192.png",9199,"94eb4727690b3834"],
  ["/anest-lenval-web/icons/icon-512.png",26570,"0965924458dca07d"],
  ["/anest-lenval-web/icons/icon-maskable-512.png",24936,"2b42e707b8ae48bc"],
  ["/anest-lenval-web/index.html",9767,"0ff18d4b4b3529b9"],
  ["/anest-lenval-web/manifest.webmanifest",827,"c11effc4423862bd"],
  ["/anest-lenval-web/robots.txt",26,"331ea9090db0c9f6"]
];
/** Pages de documents et base maladies rares, téléchargées en arrière-plan. */
const MEDIA = [
  ["/anest-lenval-web/assets/assets/content/aide-anesth-ped-2024-p04.1d40170df7fd0e2078eec8e4604d9d9a.webp",179472,"13639da2383c382f"],
  ["/anest-lenval-web/assets/assets/content/aide-anesth-ped-2024-p05.29538781c6e3bd51c9e44d143c9e601e.webp",162766,"1a23a31ec2d25fba"],
  ["/anest-lenval-web/assets/assets/content/aide-anesth-ped-2024-p06.4ae76040aac3461f84fb10944f09b137.webp",150804,"4b5441a2d279fd12"],
  ["/anest-lenval-web/assets/assets/content/aide-anesth-ped-2024-p07.e27a9e3e681c01540c5f70eaa1ae4ce1.webp",151864,"55cfe6ebfe189e3a"],
  ["/anest-lenval-web/assets/assets/content/aide-anesth-ped-2024-p08.67f56fd196c64219c4756af83bf66f54.webp",138154,"30e43388b9dcf2df"],
  ["/anest-lenval-web/assets/assets/content/aide-anesth-ped-2024-p09.57a3682758444fc35181e899ce43d021.webp",113622,"889c76013b296a1e"],
  ["/anest-lenval-web/assets/assets/content/aide-anesth-ped-2024-p10.40cb969fb22095db7e82915d9d2266c7.webp",139556,"bf03db6cebae5b58"],
  ["/anest-lenval-web/assets/assets/content/aide-anesth-ped-2024-p11.bc4ee66fa4fbd2b92fd20ac648e4a8bf.webp",177010,"5108ed178fa6ebf9"],
  ["/anest-lenval-web/assets/assets/content/aide-anesth-ped-2024-p12.209e89b0e75406648c6bd8dd7eb6a61b.webp",127974,"3bbc620a40194fda"],
  ["/anest-lenval-web/assets/assets/content/aide-anesth-ped-2024-p13.397e29bf736f6ace0e2f38af4877726a.webp",162386,"de045cddc68571a9"],
  ["/anest-lenval-web/assets/assets/content/aide-anesth-ped-2024-p14.07b32d24114775c7eee7379c8d48bde9.webp",81586,"0d3e87de91ef864e"],
  ["/anest-lenval-web/assets/assets/content/aide-anesth-ped-2024-p15.2fc2a1ec6b2d16711cf1ee5de02518cc.webp",178602,"1460b153e957e5a7"],
  ["/anest-lenval-web/assets/assets/content/aide-anesth-ped-2024-p16.e689e40d3ebc813d26762f3697233f09.webp",124450,"a327ad035652dddb"],
  ["/anest-lenval-web/assets/assets/content/aide-anesth-ped-2024-p17.ecdac028f04e4f67650812f92fcd1b2e.webp",125706,"52972f722c8eb924"],
  ["/anest-lenval-web/assets/assets/content/aide-anesth-ped-2024-p18.1ea83c94dc50e7b2801dfcdf38d34e87.webp",107828,"32e183bc13f7591b"],
  ["/anest-lenval-web/assets/assets/content/aide-anesth-ped-2024-p19.b5d5f4816b7c0101b75713f18bf187ad.webp",101974,"acf683e940385249"],
  ["/anest-lenval-web/assets/assets/content/aide-anesth-ped-2024-p20.d2c9a0f145da4740cb8584c4e430653a.webp",113056,"d3904b53840bec6b"],
  ["/anest-lenval-web/assets/assets/content/aide-anesth-ped-2024-p21.ff9be279ab7080ea90483dc666dbf32d.webp",113406,"c365b858004d7461"],
  ["/anest-lenval-web/assets/assets/content/aide-anesth-ped-2024-p22.4c7e9dd77bb52131e549e114a3e66919.webp",153216,"3f8db2cb468a0a9b"],
  ["/anest-lenval-web/assets/assets/content/demo-schema-fictif.6a7d0680b5e3f33345ec3cc629494a8d.webp",7592,"884d7815d2000cf9"],
  ["/anest-lenval-web/assets/assets/content/livre-ac-acr-ped-1.242db00858491543537059a24fd5eb33.webp",72346,"338c9bf9a3501030"],
  ["/anest-lenval-web/assets/assets/content/livre-ac-acr-ped-2.c4d1704639d8409445fd750e7d96cef7.webp",88798,"4cf385a7d773f8d7"],
  ["/anest-lenval-web/assets/assets/content/livre-ac-al-ped-1.6966c5e3b453811f944e42e2a3b7ce72.webp",64940,"c74722aaf448cfe3"],
  ["/anest-lenval-web/assets/assets/content/livre-ac-al-ped-2.2bf1148a47bcb3450398eeeaab4d890b.webp",17452,"3a4fad381d210240"],
  ["/anest-lenval-web/assets/assets/content/livre-ac-anaph-ped-1.5f5c99e3a3cf39c1057cb38b4986cd87.webp",59622,"5c0e469506a1f4e3"],
  ["/anest-lenval-web/assets/assets/content/livre-ac-anaph-ped-2.ad18bc921bd25adb401a1aea4e756787.webp",37124,"53a2798de1388815"],
  ["/anest-lenval-web/assets/assets/content/livre-ac-hm-ped-1.1c16fd641d0fe79572a26a0b873250e8.webp",169078,"79b49f2c3fb871e4"],
  ["/anest-lenval-web/assets/assets/content/livre-ac-hm-ped-2.d07b5f8758c8af686987f9f8adab1541.webp",34372,"b2f5d18ac03bf3f1"],
  ["/anest-lenval-web/assets/assets/content/livre-ac-laryngo-ped-1.f2086b743bed5d249384d1f600a8248f.webp",115086,"1a2bd0b6e9ef19a6"],
  ["/anest-lenval-web/assets/assets/content/livre-rfe-va150-30.8fe8fad036493e0fa2d1a06aff86db1b.webp",91216,"96f50d6655c73bf4"],
  ["/anest-lenval-web/assets/assets/content/livre-rfe-va150-31.6042f6bb5cd4468f22c962c2cc462707.webp",68360,"f1143c0ddfa4fa0f"],
  ["/anest-lenval-web/assets/assets/content/livre-rfe-va150-32.26c985ed91a603263431c5fe861fe018.webp",68274,"6997c71263acf7be"],
  ["/anest-lenval-web/assets/assets/content/src-abintraabdo-p001.d5423b9d4548b424a1b16a8f19c5dd60.webp",45038,"5d347f262bf3de95"],
  ["/anest-lenval-web/assets/assets/content/src-abintraabdo-p002.68554045d11a57c69ae57fcc8f30c33a.webp",55880,"1d9c11647c55cf28"],
  ["/anest-lenval-web/assets/assets/content/src-abintraabdo-p003.0556c4f232c15c7942c74205a0734826.webp",58512,"e6569dd880fe8a89"],
  ["/anest-lenval-web/assets/assets/content/src-abintraabdo-p004.715f42af020823ebd8572cdccd46d924.webp",75232,"af4ad45974bb00a1"],
  ["/anest-lenval-web/assets/assets/content/src-abintraabdo-p005.ea05200a06eb47bd439e27e749eeef8d.webp",48612,"44734714398f2221"],
  ["/anest-lenval-web/assets/assets/content/src-abintraabdo-p006.c5a496173c96e596fd82619c244ae6b9.webp",66378,"15763012774e3124"],
  ["/anest-lenval-web/assets/assets/content/src-abp2026-p001.daf2c64b582fdb53dff140247fe75522.webp",66136,"208879e3cf06c609"],
  ["/anest-lenval-web/assets/assets/content/src-abp2026-p002.b594349081b9fc8361a6085449956ec9.webp",78100,"dd8fe121d8d37a23"],
  ["/anest-lenval-web/assets/assets/content/src-abp2026-p003.7fbdd3d16219e541e5171e538a7d4197.webp",37670,"6a4f96fa62028efe"],
  ["/anest-lenval-web/assets/assets/content/src-abp2026-p004.5e1351e30c1de3f9dd05879cdb2bab02.webp",54370,"303836b871b98696"],
  ["/anest-lenval-web/assets/assets/content/src-abp2026-p005.4825e989ad9c82026010cbf6cbb41066.webp",35114,"a352e23f52a502bd"],
  ["/anest-lenval-web/assets/assets/content/src-abp2026-p006.d96c611d6551fe395f4919ae0ba59a50.webp",41772,"0cc0997d0e9fd10d"],
  ["/anest-lenval-web/assets/assets/content/src-abp2026-p007.2c01da6ec3abbd9e19ab67dc494da1a4.webp",42568,"9ecf42d9bed9cf10"],
  ["/anest-lenval-web/assets/assets/content/src-abp2026-p008.435be6365f7a9877f79bfb6275ab5244.webp",40000,"2d3c5cc037ca8775"],
  ["/anest-lenval-web/assets/assets/content/src-abp2026-p009.2cc2da3e12fb3a31c04452e2afe07148.webp",44516,"8dcb0fbdf4cbdb5b"],
  ["/anest-lenval-web/assets/assets/content/src-abp2026-p010.b602af0e041e79f183fda6f2a27e0aae.webp",42906,"58cb1983ff629106"],
  ["/anest-lenval-web/assets/assets/content/src-abp2026-p011.fdfb2e40a0f24c44a2ccee0eaabf7ea8.webp",71234,"52ff9908e82c86cb"],
  ["/anest-lenval-web/assets/assets/content/src-abp2026-p012.0ba7ebc0081902629ff1a014a6c44d30.webp",61672,"dcccd1c00d69e7e2"],
  ["/anest-lenval-web/assets/assets/content/src-abp2026-p013.00717601c2d9c3a18c140d81db11c66e.webp",45934,"b97ade3919f6805c"],
  ["/anest-lenval-web/assets/assets/content/src-abp2026-p014.e183a6e5a1fbfbcfc82548c23920c37d.webp",51526,"2d02fbfd40bffffd"],
  ["/anest-lenval-web/assets/assets/content/src-abp2026-p015.18180f5164ba81c4d212fd54d5291e83.webp",41036,"d0b3ec782a64cc34"],
  ["/anest-lenval-web/assets/assets/content/src-abp2026-p016.b63e303b560078105020c13e1266ac9a.webp",39656,"20e482d66b154632"],
  ["/anest-lenval-web/assets/assets/content/src-abp2026-p017.63c43072df7f6078e56189a72620bd8d.webp",48514,"4319e6803e948cb6"],
  ["/anest-lenval-web/assets/assets/content/src-abp2026-p018.34a58cc0d3a891ad08fbc1a757898eb2.webp",40258,"f02ec8d5b480e893"],
  ["/anest-lenval-web/assets/assets/content/src-abp2026-p019.a9ad3aeb6638153ffe6c78b16fcd7425.webp",30622,"e41e9e4ae6ad8508"],
  ["/anest-lenval-web/assets/assets/content/src-abp2026-p020.42222f39190c292a8944084c938009ac.webp",48200,"4b160fc324b06aa0"],
  ["/anest-lenval-web/assets/assets/content/src-abp2026-p021.7ab6857316534211fabae74a612a0d38.webp",57382,"3d68e92ade43797f"],
  ["/anest-lenval-web/assets/assets/content/src-abp2026-p022.2435d443c778b5034aceeb61a52579e4.webp",18426,"b505e091859b5b79"],
  ["/anest-lenval-web/assets/assets/content/src-abp2026-p023.1ddf2d740c7c47bf9fe2c5e6850d8272.webp",46804,"b75f69eab5c801ea"],
  ["/anest-lenval-web/assets/assets/content/src-abp2026-p024.ca89bc246500880b8728a508c38d694f.webp",37780,"44e2c57ac11c5188"],
  ["/anest-lenval-web/assets/assets/content/src-abp2026-p025.8b0fed87d44de1dc2978f46dd479578d.webp",44608,"5298958578cdf70f"],
  ["/anest-lenval-web/assets/assets/content/src-abp2026-p026.9c1823cbc860bdfae3d75a332b1f9aef.webp",36408,"7136b777c10b707d"],
  ["/anest-lenval-web/assets/assets/content/src-abp2026-p027.1a9b7bb6ef6829ff42e2a145c6a8e6cb.webp",46494,"6ef1565deaaa7918"],
  ["/anest-lenval-web/assets/assets/content/src-abp2026-p028.991fcae48599b7248657acc1d3e37e95.webp",31262,"ae33b438029bd972"],
  ["/anest-lenval-web/assets/assets/content/src-abp2026-p029.84117c5b9e75758529e793479a8a49da.webp",55158,"9c9a87abccacb5d2"],
  ["/anest-lenval-web/assets/assets/content/src-abp2026-p030.a6429248a24a6fa006e4ab8dc5901db0.webp",26790,"f9806927173e5bd4"],
  ["/anest-lenval-web/assets/assets/content/src-abp2026-p031.5877608bd0df5b2b18c031fe9b03299e.webp",28504,"eaad02e0de651c01"],
  ["/anest-lenval-web/assets/assets/content/src-abp2026-p032.48ec7cbef2da36307485fcd553a96cb1.webp",23898,"35ca91edefe3ba32"],
  ["/anest-lenval-web/assets/assets/content/src-abp2026-p033.0b1437b8c55f9f67b4325f327cc18579.webp",14166,"05109f76255b447c"],
  ["/anest-lenval-web/assets/assets/content/src-amygdale-p001.a30976ad8b4765187d78b8870bb032fe.webp",44656,"d695014e3490531f"],
  ["/anest-lenval-web/assets/assets/content/src-amygdale-p002.e1ab77ebd48e6620b48d45246b621240.webp",51926,"058d0924e1d64c67"],
  ["/anest-lenval-web/assets/assets/content/src-amygdale-p003.3d91f738bff4a2adc4248b93347c4dc3.webp",33822,"9913537a2c997879"],
  ["/anest-lenval-web/assets/assets/content/src-archet-p001.2357c92b6559c8088806da3496685926.webp",51414,"fddef58e7df813c3"],
  ["/anest-lenval-web/assets/assets/content/src-arthroidio-p001.07e58e9d39a3d18e89f41bc54ebdfc1b.webp",57094,"884671ff0cc32aa6"],
  ["/anest-lenval-web/assets/assets/content/src-arthroidio-p002.ebe66905a2c29aa5591652b1971aedac.webp",68858,"3e9aa60667e2c0c8"],
  ["/anest-lenval-web/assets/assets/content/src-arthroidio-p003.48ecd85d11ca5cc29e8e957de57ed097.webp",52368,"d34afebe2d2687b3"],
  ["/anest-lenval-web/assets/assets/content/src-arthroidio-p004.c3d1504831b5c686e3e1185214fd6ed6.webp",41172,"cc861c6d27e13cd5"],
  ["/anest-lenval-web/assets/assets/content/src-arthroidio-p005.efaa63029c5c87167ccc9c5b13e2201b.webp",20750,"64d42afa2fe4cf29"],
  ["/anest-lenval-web/assets/assets/content/src-arthroidio-p006.a29280a370e76e2e5afcf025c4db977b.webp",61594,"da1652e18263a8f6"],
  ["/anest-lenval-web/assets/assets/content/src-arthroidio-p007.c4efea0cb02d7cdb62a1cbb482f8e76f.webp",30190,"980543d821ab330f"],
  ["/anest-lenval-web/assets/assets/content/src-arthrosec-p001.57b3ec5d34492eaf81027c2e72f33589.webp",56560,"1fbec146a3bb8492"],
  ["/anest-lenval-web/assets/assets/content/src-arthrosec-p002.63e039f2bd13c5650cae9111847abc13.webp",68858,"fc711b7fb79b6730"],
  ["/anest-lenval-web/assets/assets/content/src-arthrosec-p003.2da2a755304f1b246c9f96f054b921a5.webp",62500,"576e3ad3840cf86c"],
  ["/anest-lenval-web/assets/assets/content/src-arthrosec-p004.637187cf889a8fa0e6c0d947a1a26d98.webp",23258,"2c7f000c0cc0a707"],
  ["/anest-lenval-web/assets/assets/content/src-babynad-p001.9abd09a736d7f6792a26873f217efa34.webp",23830,"329710a05966ff88"],
  ["/anest-lenval-web/assets/assets/content/src-babynad-p002.e26776b8e93fcbde40390a5fced8fdef.webp",23530,"db737c60e176503a"],
  ["/anest-lenval-web/assets/assets/content/src-babynad-p003.98cd681483d08fd850840d1c67415d6d.webp",20684,"0773bd99516ce83f"],
  ["/anest-lenval-web/assets/assets/content/src-babynad-p004.e470bdf293af4b2a85d2832efc6fdd7f.webp",29160,"3f3aca0277b9b2cd"],
  ["/anest-lenval-web/assets/assets/content/src-bilancoag-p001.4a85fa551bba7e05bd3e698bda24ec87.webp",46978,"0e6627905cc34d5a"],
  ["/anest-lenval-web/assets/assets/content/src-craniectomie-p001.3567bd6487cefab6215608f67e6e86e8.webp",54654,"ff552bde2618e8bb"],
  ["/anest-lenval-web/assets/assets/content/src-craniectomie-p002.1eb47248b70bea5f37b767753a832ceb.webp",56544,"9dc79d3e1f0deb09"],
  ["/anest-lenval-web/assets/assets/content/src-craniectomie-p003.492265eb89aa699f554a1665be8473b3.webp",61554,"38816c074df571f9"],
  ["/anest-lenval-web/assets/assets/content/src-craniectomie-p004.be5c715606919aee40748c7a5cb92b07.webp",46894,"8c6e8d3628015c69"],
  ["/anest-lenval-web/assets/assets/content/src-crisehtm-p001.927bf930e359b056a1735fa7defc765a.webp",44364,"f3a0cff422831be8"],
  ["/anest-lenval-web/assets/assets/content/src-crisehtm-p002.eb207dc5dd32087f945a3901e50bad71.webp",61950,"914aa4c80b5f777c"],
  ["/anest-lenval-web/assets/assets/content/src-crisehtm-p003.11d81fc9b65478308d20ee2400c63759.webp",32848,"e5491846870f3052"],
  ["/anest-lenval-web/assets/assets/content/src-crisehtm-p004.934bcea5a20df56faaaf098797a5fc41.webp",23712,"05fce0183aa4306e"],
  ["/anest-lenval-web/assets/assets/content/src-crisehtm-p005.eae00d7bb66a2d675491bbee8fdf6837.webp",15796,"26a1dd4ad394aee0"],
  ["/anest-lenval-web/assets/assets/content/src-crisehtm-p006.65629fb1db1f23d7d49eba09f9dad58a.webp",7060,"569aa2785a6f16bc"],
  ["/anest-lenval-web/assets/assets/content/src-crisehtm-p007.b8f053470f33abf6a20507f29854a30e.webp",61672,"e1e20fe11bbc9d6d"],
  ["/anest-lenval-web/assets/assets/content/src-dantrium-p001.bf911d2835150639768696cd1e59dffd.webp",44250,"57e9ab830c2152d0"],
  ["/anest-lenval-web/assets/assets/content/src-dantrium-p002.98e9ea5e23bb454b95d629ec87d06528.webp",39034,"1873013c9546280a"],
  ["/anest-lenval-web/assets/assets/content/src-diabete-p001.478bb8bcdb7336c39aac8e8313fd4e36.webp",41504,"80bdc43613704b02"],
  ["/anest-lenval-web/assets/assets/content/src-diabete-p002.4adcd2ab375b9e2c7263f9afdba9db41.webp",49772,"52540f0f39fdd091"],
  ["/anest-lenval-web/assets/assets/content/src-diabete-p003.f89d5bd78e50ee72423a450f943c746b.webp",50774,"d3be469312fbca49"],
  ["/anest-lenval-web/assets/assets/content/src-diabete-p004.728062200770abca3d5f3c2806be6762.webp",49748,"817424234810818d"],
  ["/anest-lenval-web/assets/assets/content/src-diabete-p005.bc87773deb4f23cb1bae247c8d33849f.webp",51104,"cbfbf8658b15c197"],
  ["/anest-lenval-web/assets/assets/content/src-diabete-p006.f0607fc88bbaf90784b01fdac5f644f9.webp",55902,"3ebab836b3dd6b9a"],
  ["/anest-lenval-web/assets/assets/content/src-diabete-p007.07e8c614f40dc6753f56888dc7a8755f.webp",21596,"4e7a62358d256cdd"],
  ["/anest-lenval-web/assets/assets/content/src-dilutions-p001.7e62c54f09a2d0d9f0f667430ebcc270.webp",32780,"f5babd63dcc70310"],
  ["/anest-lenval-web/assets/assets/content/src-dilutions-p002.d1498971eb6a0197d6622a2e83bbc0fb.webp",11486,"4c0d18d82f7da27d"],
  ["/anest-lenval-web/assets/assets/content/src-drepanoechange-p001.1f8a07429be64c4bd9dd5849b2e7af36.webp",44162,"c429b12294fce644"],
  ["/anest-lenval-web/assets/assets/content/src-drepanoechange-p002.60ee94f16f327540d61875761c526174.webp",47512,"cffcac95c591b070"],
  ["/anest-lenval-web/assets/assets/content/src-drepanoechange-p003.129a491fc4ee561d8c462fe598cfafb2.webp",32460,"56a3926a3ac9b7eb"],
  ["/anest-lenval-web/assets/assets/content/src-drepanoperiop-p001.f59893425fb330e917c82753e2991db7.webp",50018,"c4376ff7aef16f01"],
  ["/anest-lenval-web/assets/assets/content/src-drepanoperiop-p002.796afe5f663baeb3894c954ae3b8ce78.webp",43556,"cee6cb80f1a82cd5"],
  ["/anest-lenval-web/assets/assets/content/src-drepanoperiop-p003.e22fbb894941af1ba9d973f530e88b44.webp",42978,"9fc5b9c2ad6f4e2e"],
  ["/anest-lenval-web/assets/assets/content/src-drepanoperiop-p004.aa712873af33c1b7f83959a2f05e39ec.webp",58230,"13f71e7d23231a96"],
  ["/anest-lenval-web/assets/assets/content/src-drepanoperiop-p005.0552dd2b0b752ab05f208ca1c0235605.webp",47506,"a642e8db7641a2e3"],
  ["/anest-lenval-web/assets/assets/content/src-drepanoperiop-p006.dd727ea63611d91fb85bc9c0adddd7c9.webp",43374,"4b17eaca2f028016"],
  ["/anest-lenval-web/assets/assets/content/src-drepanoperiop-p007.12071e23b1f0db417001230f669c2478.webp",42934,"63580cf50506d822"],
  ["/anest-lenval-web/assets/assets/content/src-essi-p001.fc1984ca1eef8ebf5eaec04172d37b26.webp",57926,"02cda0bae3661405"],
  ["/anest-lenval-web/assets/assets/content/src-essi-p002.b259fc8722bc19c9cc830c89ed221696.webp",31354,"522c20578eaa8d7c"],
  ["/anest-lenval-web/assets/assets/content/src-heparine-p001.8a35b469365f8c7858ff7e64709af657.webp",23640,"9d0da3d7a798a077"],
  ["/anest-lenval-web/assets/assets/content/src-intralipide-p001.935c1f9b9dbde51efbacdabe8bc49365.webp",38716,"6cbe1333c2545506"],
  ["/anest-lenval-web/assets/assets/content/src-ioaenfant-p001.f6adcba2987a63e9150cdb012a31f77f.webp",50042,"4d8bfbc4570a3bd0"],
  ["/anest-lenval-web/assets/assets/content/src-ioaenfant-p002.7b483ac1f3b47e35adb850bd73d95a43.webp",36118,"040d783c4d2906bd"],
  ["/anest-lenval-web/assets/assets/content/src-ioaenfant-p003.968e1d82feb0ff9a97fd6a02925c02f5.webp",19136,"e9a927775839fdb8"],
  ["/anest-lenval-web/assets/assets/content/src-ioaenfant-p004.dcaf92548c2acdfa315c294e9ad6728a.webp",31478,"8b85c89fbf0d76b8"],
  ["/anest-lenval-web/assets/assets/content/src-ioaenfant-p005.fc99ec1713838a6a4a4f973071594cee.webp",20302,"7f677b986e3e74e9"],
  ["/anest-lenval-web/assets/assets/content/src-ioaenfant-p006.ce26d0ec7b36e48dd32a7de1bcb4e0dd.webp",46202,"18eb7249a82705ae"],
  ["/anest-lenval-web/assets/assets/content/src-ioaenfant-p007.6aa71ed231627ef3b5cc1b222dd0fe64.webp",19510,"66ecf5846507fe78"],
  ["/anest-lenval-web/assets/assets/content/src-ioamat-p001.ca06ec9d0e8d574af33da2ae1403adc9.webp",52774,"066a7708df159e27"],
  ["/anest-lenval-web/assets/assets/content/src-ioamat-p002.8f28b993c525676b28e3a26d7b16f939.webp",41806,"2f21b5d3237ddc7b"],
  ["/anest-lenval-web/assets/assets/content/src-ioamat-p003.2cb17f505752080bc08de1a6f9bf43a2.webp",36368,"8cbd1d78363f6a76"],
  ["/anest-lenval-web/assets/assets/content/src-ioamat-p004.1856604e7bded040366aa4a67300affc.webp",26334,"51612ec369516f51"],
  ["/anest-lenval-web/assets/assets/content/src-ioamat-p005.ceebef8a9a74a74f439ac9cc4d5c686a.webp",36748,"4a1d845e89c64246"],
  ["/anest-lenval-web/assets/assets/content/src-ioamat-p006.77ee03e8dfc3b92e00eb1ac17633ea76.webp",38508,"75c65149ea7135d1"],
  ["/anest-lenval-web/assets/assets/content/src-ioamat-p007.bbc2975c145d8173c4f68afa963d1d63.webp",58806,"f963bfbcda5fd6a5"],
  ["/anest-lenval-web/assets/assets/content/src-ioamat-p008.87bef31ac67ce38d7c493e82de332abb.webp",47854,"9ab7000144d8638e"],
  ["/anest-lenval-web/assets/assets/content/src-irm-p001.7fdf0a140bd5ba88a1d5e412452c93ad.webp",34468,"f950833a7413d812"],
  ["/anest-lenval-web/assets/assets/content/src-irm-p002.ee4a8138ce8951d278ee68dab3fa85f1.webp",39378,"af2e1f048a2d78c8"],
  ["/anest-lenval-web/assets/assets/content/src-irm-p003.41b71027d5810a32270152dc57d67601.webp",13876,"a21181afac56f403"],
  ["/anest-lenval-web/assets/assets/content/src-jeune-p001.6246dbf7dba82cb187efd9bab1f0f62b.webp",41028,"5478b78f1832b922"],
  ["/anest-lenval-web/assets/assets/content/src-kitanaph-p001.f3a36505a6d55f85b3e0bd6bd7ff9388.webp",20888,"ac84cb061ee8b29f"],
  ["/anest-lenval-web/assets/assets/content/src-kithtm-p001.fce1f98c2d5bbc6e4052bcf5d76a6249.webp",42484,"ff73567018762ccd"],
  ["/anest-lenval-web/assets/assets/content/src-kithtm-p002.0cd23e44c9cdade1d64624591b97b360.webp",18076,"6f0080239c764243"],
  ["/anest-lenval-web/assets/assets/content/src-ktdomicile-p001.1e30e8373525c2db85e97e7c7597fe59.webp",46110,"1e496dd1ab7e385a"],
  ["/anest-lenval-web/assets/assets/content/src-ktdomicile-p002.7cabacb32f52c678ba273b6ec411392b.webp",41990,"516eccc5578412fc"],
  ["/anest-lenval-web/assets/assets/content/src-ktdomicile-p003.5bb451f321f6185235ce6375b7b985ba.webp",59860,"d036cdea1836db1e"],
  ["/anest-lenval-web/assets/assets/content/src-ktdomicile-p004.5912197fbbb594b9c9337057e6e6850f.webp",29978,"6c00189bc3da826e"],
  ["/anest-lenval-web/assets/assets/content/src-ktdomicile-p005.929788134d8db3dc12a2d6bcce0b1816.webp",45524,"7b875a89db8d7f43"],
  ["/anest-lenval-web/assets/assets/content/src-ktdomicile-p006.2c6f3dfab441880ba4102537b3ba79f7.webp",29850,"2344bcd6e93b9aec"],
  ["/anest-lenval-web/assets/assets/content/src-ktdomicile-p007.1eadae79a8c4a515e348ae6cc9a48324.webp",40032,"f900455d7274082e"],
  ["/anest-lenval-web/assets/assets/content/src-ktdomicile-p008.46fae58af4c9d58fa8221803f2759ef3.webp",21618,"62a44610b6346798"],
  ["/anest-lenval-web/assets/assets/content/src-ktdomicile-p009.69970912dbcebc08d7edc075898183ff.webp",72170,"109858402975f7c4"],
  ["/anest-lenval-web/assets/assets/content/src-ktdomicile-p010.7b481604ecfed7039e72b313119da190.webp",164498,"dc5eec588611747b"],
  ["/anest-lenval-web/assets/assets/content/src-massesang-p001.589165e1afd0e6db21cf2c5ead0edc1c.webp",58108,"4b040903a53d0919"],
  ["/anest-lenval-web/assets/assets/content/src-massesang-p002.b60c94eb69882f06d0a0a79cc9208de7.webp",56616,"42ee43d8de7c326f"],
  ["/anest-lenval-web/assets/assets/content/src-massesang-p003.b50cf9edd40e14273c0df3d8674c353c.webp",53986,"8e5e3a41b983a40f"],
  ["/anest-lenval-web/assets/assets/content/src-massesang-p004.33d033d7fd6692ac289cc74f9d2e7e36.webp",13680,"8ac4a9031252b0a3"],
  ["/anest-lenval-web/assets/assets/content/src-midline-p001.c3ce4cd32a1b17292451332f3099624d.webp",45020,"4d7d1bfbdc0d0a06"],
  ["/anest-lenval-web/assets/assets/content/src-morphine-p001.22754b76c87f1dde2519c84db1d05a33.webp",39570,"ad3bab418fb1bf21"],
  ["/anest-lenval-web/assets/assets/content/src-morphine-p002.b49fabe1e42b467e769fd7b7bb7146f9.webp",54950,"74b7f8642429e379"],
  ["/anest-lenval-web/assets/assets/content/src-morphine-p003.4e62fe9004cbea15d076d92bb2d3c3f6.webp",56910,"1c3541829040cc1e"],
  ["/anest-lenval-web/assets/assets/content/src-morphine-p004.77fc7edd4ab17425e93d5300ff0b3bd3.webp",46656,"c4e35aec4147ea6f"],
  ["/anest-lenval-web/assets/assets/content/src-nalbuphine-p001.1c091d926d378592ccce6c7162ecc869.webp",47264,"7e0eadbdd48f33d6"],
  ["/anest-lenval-web/assets/assets/content/src-nalbuphine-p002.10696dcb21a31cd2403dc1a5425ffc78.webp",22022,"a2a4370b48c0d1aa"],
  ["/anest-lenval-web/assets/assets/content/src-neuropath-p001.715605fbc68f234becde57469bcaa27b.webp",39080,"ed15d1c3a2d5ee44"],
  ["/anest-lenval-web/assets/assets/content/src-nvpo-p001.c4a91ba384468a1e8274b06faffbd499.webp",28436,"11bfdb3b3e9b1b67"],
  ["/anest-lenval-web/assets/assets/content/src-pmo-p001.153b014a47e04360bb5f09937ee2428f.webp",55344,"d4402bc957d7c36c"],
  ["/anest-lenval-web/assets/assets/content/src-pmo-p002.52a8970d064aca09c7e4f04b274dffec.webp",53224,"5cf4ba861c863d78"],
  ["/anest-lenval-web/assets/assets/content/src-pmo-p003.72472c6850975661b57a7e426b712c1a.webp",60148,"95a05cc37592ee41"],
  ["/anest-lenval-web/assets/assets/content/src-pmo-p004.5163a0d06da425b0bd4336b4ba8ae1f9.webp",56010,"f93f9d86687dda57"],
  ["/anest-lenval-web/assets/assets/content/src-pmo-p005.92b6acf348cff83eada1dee6d1106b8e.webp",60882,"6e180235d5dea448"],
  ["/anest-lenval-web/assets/assets/content/src-pmo-p006.e565bda35df7ce8e2e906524c9ef99ac.webp",57138,"8b86fa69ef82cf4d"],
  ["/anest-lenval-web/assets/assets/content/src-pmo-p007.b8590b30817d6413d12100da8e553577.webp",44710,"653c1f2e0763ff5c"],
  ["/anest-lenval-web/assets/assets/content/src-pmo-p008.e1e4c2c71ca68a70388f56f507cda0f5.webp",58316,"b3028d5a806ddd0f"],
  ["/anest-lenval-web/assets/assets/content/src-pmo-p009.b815ed3fc5433989d462cb490eeb8143.webp",64106,"d79f9abfc0953033"],
  ["/anest-lenval-web/assets/assets/content/src-pmo-p010.9af5665cafad4c92120f551c82d5e413.webp",80394,"1884e2b244eedf0f"],
  ["/anest-lenval-web/assets/assets/content/src-pmo-p011.54e07c44ada1b2c04c3a33f2b554365f.webp",69222,"d2a56f020932e46a"],
  ["/anest-lenval-web/assets/assets/content/src-pmo-p012.43cbd021ff4a9cf2ac47270bacacf471.webp",23646,"e9e0d7fd0a39421c"],
  ["/anest-lenval-web/assets/assets/content/src-pmo-p013.b91d3eded9fb2e15b0adf97d8525d351.webp",44878,"16396e7010736d2a"],
  ["/anest-lenval-web/assets/assets/content/src-pmo-p014.3055154dd2e928f25f87889ce7f61af6.webp",42976,"550494f2324104b3"],
  ["/anest-lenval-web/assets/assets/content/src-pmo-p015.61b42691d38e9b491ca78db63899246e.webp",46610,"eac648de73ba6673"],
  ["/anest-lenval-web/assets/assets/content/src-pmo-p016.74c49de483e1ebd2bd7c36957ad72fb7.webp",27262,"fc27babda3fb3c46"],
  ["/anest-lenval-web/assets/assets/content/src-pmo-p017.a90298d95f69bf855711d0a5ad90ec37.webp",22202,"3037181cea77f8e0"],
  ["/anest-lenval-web/assets/assets/content/src-radicotomie-p001.2b95943aeddcaa2b8e7b8ed7ed2f94aa.webp",57466,"24c6fe18e71919ad"],
  ["/anest-lenval-web/assets/assets/content/src-radicotomie-p002.5009bf39963273f01f590a72dbf2729f.webp",52186,"01b0180f2761dc32"],
  ["/anest-lenval-web/assets/assets/content/src-radicotomie-p003.3b56f152baf9257293948c39354e8051.webp",57512,"5a9c4c2db0fb34f3"],
  ["/anest-lenval-web/assets/assets/content/src-radicotomie-p004.90e70b2d800b854b99d6fe44426f84e2.webp",41736,"f2d33d40a44774ad"],
  ["/anest-lenval-web/assets/assets/content/src-radiologie-p001.0689de0b499cd7f9788801ad12b9aae0.webp",70364,"f149894c06bb3c0f"],
  ["/anest-lenval-web/assets/assets/content/src-radiologie-p002.8ab6813e4539d251ded4b40e3a75a39b.webp",72976,"df5915ba8454dd1e"],
  ["/anest-lenval-web/assets/assets/content/src-radiologie-p003.1bf9e22e0104fb374c594b95901cb1a9.webp",20708,"02de62a24bbb4bf4"],
  ["/anest-lenval-web/assets/assets/content/src-radiologie-p004.842a45b4c858da3446f465660ef5e5fc.webp",21404,"f9e2cadc2bb818fb"],
  ["/anest-lenval-web/assets/assets/content/src-radiologie-p005.ea80f37799e0ed0e817f4c9c2ddbf774.webp",25622,"987ac0d869cd9f60"],
  ["/anest-lenval-web/assets/assets/content/src-sondeendo-p001.0e798dc767a8a8fb9d294713ded87da0.webp",23872,"f31964168bdb1c5d"],
  ["/anest-lenval-web/assets/assets/content/src-spml-p001.412a41599a5cf8749ee2c0e24cca2e2f.webp",59676,"744ea7a14d5455c4"],
  ["/anest-lenval-web/assets/assets/content/src-spml-p002.372552bd935273c9cb6af2ba9cc38f16.webp",54056,"deefae001d93f394"],
  ["/anest-lenval-web/assets/assets/content/src-spml-p003.cac691b247bd983e9e4a724d696a432d.webp",58298,"7a1acf961671c54c"],
  ["/anest-lenval-web/assets/assets/content/src-spml-p004.1a608b87f6d1a3599d453dff64e559ac.webp",11262,"ace4fc4c45843086"],
  ["/anest-lenval-web/assets/assets/content/src-stationshtm-p001.29d4aa3d00a97c0f513cae0f4542c7d7.webp",42850,"c59783f82f590928"],
  ["/anest-lenval-web/assets/assets/content/src-stationshtm-p002.f0c75447b2603e4c8208893d6748ec5a.webp",57180,"8c6ba30894e2dbdc"],
  ["/anest-lenval-web/assets/assets/content/src-stationshtm-p003.0ec5d97442544dcf880036535cb2ff3d.webp",87940,"1286bbbe27726b66"],
  ["/anest-lenval-web/assets/assets/content/src-stationshtm-p004.272b2a23fc6a97cc8789f325b0fd3eb9.webp",9520,"064a885e83baaafc"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p008.74ccad3b447aa74013d28be393cdd3e4.webp",113832,"f18cbe93c9928d4f"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p009.f17b711e03a5a090ba00194f0facc057.webp",82216,"9058df25f707327d"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p010.41a9a83a54dc27f2ad55707ad256e156.webp",126614,"d262139276ca7086"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p018.e588a4e1c52769b08f3db38d2fe487a7.webp",104244,"0e49ebaf3cc4a34b"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p019.59327e44629f5e173734329dfce4fdf6.webp",103812,"2a03fce9120371bd"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p020.12c81005674c65efbde8c336b6229a54.webp",110236,"d728c62aa13fc9a4"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p021.1b91fc380c072023807cdb3821ab3778.webp",61326,"84ad8cc8416d1d18"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p022.d82084846807c4bfc632badc65322d8f.webp",110170,"1656f104e7a48e0f"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p023.87a13d260a844ff59c3b319b0b91c27d.webp",62274,"c97ec957661e5ab1"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p031.28b3730505369595db07c0a8f775734b.webp",113780,"453e756531472402"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p032.ff35f7d74dfab0748cc0705a3d26be2b.webp",110022,"bba1d933958bd602"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p033.7ec8592efbcaa8d3762d7eeb101db427.webp",85388,"cd99a376b71d066c"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p034.cea1bac0e88e13a935a2667f8dd748fc.webp",81442,"20e3654c727f0d19"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p035.b73e13913c06b9d62e36acce3ae2785c.webp",123766,"a6d3af1d6caee6b2"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p037.31ca205917a670ebddb72daf0d5d69df.webp",67890,"74620baedc1c7427"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p045.41ee95560177bf82e68d0ab63b1e051e.webp",104408,"99f3907433a8aa1a"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p048.37eb075b538c5724d373173fa825d414.webp",107346,"ee5043ad0097a292"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p050.a2c43c76f444b09a6d10b233618d0cb4.webp",108352,"2c88b87e243e02f0"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p054.c2f6a8cb2778e91206cd7fdba3898b92.webp",104560,"c167e1d6c7db0040"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p070.ee01d197bcc823751d4ce974e62448ac.webp",108494,"3370790c21ef20cb"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p072.f042a8b4f2ca4ca1c698c1e7ed29b9ce.webp",120704,"a490772aa0b0424b"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p073.56a7b4b36afd209ea6cba5f0f102c915.webp",92860,"3640dfa514f8f823"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p074.b9d7d2250116faf0b78fd5bac611ba2e.webp",90168,"d17306ffdb9b34a3"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p075.6eafe0281f7f4b1cbcf08b14dee206c8.webp",93548,"ec2b3caf69755a91"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p092.c2993601f89025e65af06223cc5622d3.webp",76584,"aec67db5578aab8d"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p093.6c3ee311c5370f184c756e529f4d29a2.webp",97802,"54759c541bb2d91c"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p094.f22747b85d426a9abaaeacd911542152.webp",95254,"fd1b9a8649ba0fc8"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p095.a0299f139b316b6209399ae5eab0e218.webp",75852,"110db95118b1c1a7"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p096.b9a1923d7ce1d107848f54626c657ce0.webp",104264,"ceabb1afdc9814e2"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p097.a261fdc32cbd0367288ae79ddc16e18d.webp",92060,"8088205d25918360"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p098.2ea9c6c2682690eea4d48ea44532ae04.webp",118476,"6376ad6d40a8642d"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p099.3233f93ca2228142edf132006f2d50bb.webp",76546,"1d0528096496db79"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p100.a4e2ebd35a97dec7f11f0e8fb5087f70.webp",86528,"1f0eeed61aba0848"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p101.57413c533b6669bcd7856cf7b41ca740.webp",111242,"8810415c593c9106"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p102.c630fe04603330962cc37acc65660b04.webp",99592,"601d363e0c39cba5"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p103.4837e57de2e8ebb22f25fb891c3eff4a.webp",88888,"2e8f63e7e80f28c0"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p104.e02f1a5c22ed568fbad2d8706759164c.webp",94302,"0a0c8f8f6e07990b"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p105.844cf0e323deb877de727ed1d1d62fc3.webp",89532,"5ae397bd53f3f2de"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p107.a2864741f81beca324d899bb801e7c7b.webp",82684,"9e3f634aca389399"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p108.ccfb980d9b709e0d97404916d3498ac2.webp",84832,"00c9d5482481936f"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p109.c1da469537d803cc1ef11c8bb2e4c9f8.webp",91412,"87d865fec926df3f"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p110.ff035b893707e4d70928912e8748e05d.webp",94862,"5573092ab33a9372"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p111.9a618a0434e03e1957b82a03f6657d20.webp",81790,"1769f3fabc2abf99"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p112.4beb742a89dcdc2df7c069a971ab050c.webp",116482,"ee6032a681c4721b"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p113.ba2e754d656a43e4bdfcadb05b7b3f13.webp",105796,"2c3e62ea4e3995dc"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p114.b95f311a8685b51837b353145e60232c.webp",92524,"92bbd7571c408f02"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p116.f49aedf591fa8cbd24153278f272d8d2.webp",92308,"a666559b8c0ae219"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p119.9b57aba25b120ee54b3eb1f7986e48fb.webp",87544,"929fae0700bda2fa"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p123.ef27fccbf9f8711f469f1719f0bec5c7.webp",99354,"de6e94ab2fd50689"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p176.1be4451b5bac839ced02d50af084d159.webp",72752,"d24aedf2d1e2535b"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p182.b25fb28c36525a59affe130fca1f06d1.webp",77828,"3ae20693994aaf87"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p183.eb293eaa769733de1fccb73f2bce1c1d.webp",84768,"ab9e56eb71bdbc68"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p184.466836251e55c91792b30ba9d5efa782.webp",120196,"ad96bb8e9b22525b"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p194.687f9b5da9ab581d985e36c86142e219.webp",84890,"2c72e674a1671b2f"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p209.fea8e037258def5c0d6090c6bb35c0e0.webp",85538,"929d0046574be136"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p211.84e062af34f8e989b0553f135f4b2853.webp",94530,"3352ebed47a4c397"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p212.d7162d1e6f6701a091d349e984bb0481.webp",88398,"e5af62736fb795a3"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p213.a464433867ab31c8cd602b7095642185.webp",96746,"71ee283bd30b2538"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p214.d17396ab13dd5c0c8e08aaabcccfa0d9.webp",97574,"b70ca06af36a9c39"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p215.2fc458c0b03b3470513fff058fd7df55.webp",110248,"7be52a1cea2b8cf2"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p216.5f39d23a3adc3bc555b880428d5097e7.webp",55430,"b25161f68efbca20"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p218.3bdb6eb10c4eb40160a4bba888b5c3d3.webp",78160,"fe077e77e4353df7"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p220.efa33016568118ad8cb2002483354977.webp",78030,"402db51ae57eb225"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p221.498dc48cd55ea5cd01f061591cdcab34.webp",94578,"6224742a0c910ecf"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p223.285c114c977d005af62499759367a1e1.webp",86822,"7227add68a3c5e99"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p224.278624056bcfccc1c238e0034b95f59b.webp",95354,"d49f57f4f332a3b4"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p225.02a28e358f9d1cbb95f6322e0c4f2277.webp",66140,"80d20f646d494014"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p226.6b31fe34b101bc05d6e129f7f8b01afe.webp",101302,"ae16f3640dc198c3"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p227.0f11c1f51a5cf13ba6acd5501f140df9.webp",110008,"c035b15afeabb9b5"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p243.915b5f355f94c6cfc3b60b2cd7a8b260.webp",94900,"bf0652b6191080ea"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p244.9cd6f52e35dc21b6cd894de9e7d484de.webp",125074,"98a4fbe81829b4ff"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p246.9b0d9e2abd4f624384575de91b29cc03.webp",92210,"e77cc02821492919"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p249.8d243366bdebd54a029bca122a665e2e.webp",72590,"d3322c4a5fba174e"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p257.6c387d5b8cd48c0f376830de73976c40.webp",93824,"7caa4095d7f86f2e"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p258.56886952c779f4330f4484fd060339c7.webp",89176,"681f06c573f84ac1"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p259.87bc446f55c0cd530f717d112b6c911e.webp",72632,"ee32fc97d44ca60b"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p265.bf7f593b6ab39bfce919d298d2ad5a24.webp",80682,"bc7b64686015baf1"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p266.e3038ae7c4aa425999ef4df0fdfee469.webp",86582,"440a92eb11c1ade5"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p278.ee819dadc3416443362c299ded133143.webp",96566,"a78214fc9b0e02e3"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p279.14202943c9b86bf5d2d3e4ce71ccf5d7.webp",108458,"28af7bf9f0178207"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p280.a194095f8783216fe0038ee784e8bf97.webp",92178,"249bb44679cd4f92"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p281.ca6cb5be0f3ccd761ae299ab348a0063.webp",96584,"d69e1a04ed9987d6"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p282.e206d2aaed1dad0928f1949c275323c1.webp",111012,"b7db4c4075bda55a"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p283.0a6aa3f5c2057d94ac7fba150b360dd3.webp",54668,"2c4d8f4171943c6a"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p284.8030674a79ae8e46d39f41e5d77c1e69.webp",95184,"52014faf9a1d01e1"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p285.4b1dc6c507e45738d221c28fdb7ea2c3.webp",59846,"cb35e7717605e4bb"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p286.237a396e98816d980be5975199a4b857.webp",52952,"e0c9cf347144ac08"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p287.4a10a43f4cc2d0326f664b93ab1e78eb.webp",54516,"b3b106b0885c7337"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p288.a6e0129289a4da66dae3ee8ef0a4374b.webp",68076,"e5732328346b4ff7"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p294.290d8678c618b3f45b40de898ee87b31.webp",48108,"8c22cb3bc445a188"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p295.8cddc0eecbcd85fa4ff623b336a7e08d.webp",41212,"6f860b623501b805"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p296.350d530a15d39dd1384eaf404606ac3f.webp",92448,"113de993c23840a5"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p297.a9780b19b3106af7c9a2344af4d9756d.webp",74620,"12b9963335983790"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p300.991c1f8fc1b711e78e58c2f0381d3727.webp",58610,"17710dc0f45b1dbc"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p301.ac0497577ce6b6dd9696680b3c31c321.webp",55566,"2bcc3db9b6548d6b"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p302.0c363d1329ee594134e771afc5e7df51.webp",52336,"1347575bc0b9e51b"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p303.8eb805f2f84631ee1655f85f02be1ee2.webp",84330,"85bce09df41e084d"],
  ["/anest-lenval-web/assets/assets/content/src-tdp-p304.85d51e7e2eb03e1e57fae96c91de88b9.webp",111240,"e92314649d065d75"],
  ["/anest-lenval-web/maladies-rares.json",4951335,"4ded379e0c2cea5c"],
  ["/anest-lenval-web/pdfjs/LICENSE.txt",10174,"0d542e0c8804e39a"],
  ["/anest-lenval-web/pdfjs/pdf.min.mjs",481423,"246b088f41435963"],
  ["/anest-lenval-web/pdfjs/pdf.worker.min.mjs",1128591,"88b29a656ecf0b10"],
  ["/anest-lenval-web/pdfjs/standard_fonts/FoxitDingbats.pfb",29513,"845c752392b6c914"],
  ["/anest-lenval-web/pdfjs/standard_fonts/FoxitFixed.pfb",17597,"b6c8fe53f134b8b6"],
  ["/anest-lenval-web/pdfjs/standard_fonts/FoxitFixedBold.pfb",18055,"f1b7159702973f54"],
  ["/anest-lenval-web/pdfjs/standard_fonts/FoxitFixedBoldItalic.pfb",19151,"8a000945843bd31a"],
  ["/anest-lenval-web/pdfjs/standard_fonts/FoxitFixedItalic.pfb",18746,"5007faf8320fa1fc"],
  ["/anest-lenval-web/pdfjs/standard_fonts/FoxitSerif.pfb",19469,"4f57d2b9d884af8f"],
  ["/anest-lenval-web/pdfjs/standard_fonts/FoxitSerifBold.pfb",19395,"0bdf4b04e9641398"],
  ["/anest-lenval-web/pdfjs/standard_fonts/FoxitSerifBoldItalic.pfb",20733,"a406cac82583bf98"],
  ["/anest-lenval-web/pdfjs/standard_fonts/FoxitSerifItalic.pfb",21227,"610ae0687198045c"],
  ["/anest-lenval-web/pdfjs/standard_fonts/FoxitSymbol.pfb",16729,"47967d055530e735"],
  ["/anest-lenval-web/pdfjs/standard_fonts/LICENSE_FOXIT",1553,"b578cdd2345840ad"],
  ["/anest-lenval-web/pdfjs/standard_fonts/LICENSE_LIBERATION",4414,"93fed46019c38bbe"],
  ["/anest-lenval-web/pdfjs/standard_fonts/LiberationSans-Bold.ttf",137052,"361c61b82d575c5c"],
  ["/anest-lenval-web/pdfjs/standard_fonts/LiberationSans-BoldItalic.ttf",135124,"a224075ac17495ad"],
  ["/anest-lenval-web/pdfjs/standard_fonts/LiberationSans-Italic.ttf",162036,"832b4406dbef2362"],
  ["/anest-lenval-web/pdfjs/standard_fonts/LiberationSans-Regular.ttf",139512,"f8ace1f892b2bd9d"],
  ["/anest-lenval-web/pdfjs/wasm/LICENSE_JBIG2",12862,"9e66b7f1b934a28b"],
  ["/anest-lenval-web/pdfjs/wasm/LICENSE_OPENJPEG",2112,"a6af136f3e15038a"],
  ["/anest-lenval-web/pdfjs/wasm/LICENSE_PDFJS_JBIG2",555,"aad3cce09842e00e"],
  ["/anest-lenval-web/pdfjs/wasm/LICENSE_PDFJS_OPENJPEG",1285,"717fc62da03292db"],
  ["/anest-lenval-web/pdfjs/wasm/LICENSE_PDFJS_QCMS",1285,"eb5104ca33552be0"],
  ["/anest-lenval-web/pdfjs/wasm/LICENSE_QCMS",1121,"36d847ae882f6574"],
  ["/anest-lenval-web/pdfjs/wasm/jbig2.wasm",105557,"df85117444f0f015"],
  ["/anest-lenval-web/pdfjs/wasm/openjpeg.wasm",250009,"67b8e2b162da472e"],
  ["/anest-lenval-web/pdfjs/wasm/openjpeg_nowasm_fallback.js",451777,"07c3c33618273087"],
  ["/anest-lenval-web/pdfjs/wasm/qcms_bg.wasm",94519,"6017eca5939cde18"],
  ["/anest-lenval-web/signes-hpo.json",1045241,"4737a700f8650e88"]
];

const PREFIX = 'anest-lenval-';
const CACHE = PREFIX + VERSION;
const MEDIA_CACHE = PREFIX + 'media';
const STATE_CACHE = PREFIX + 'etat';
const INDEX = BASE + '/index.html';
const STATE_KEY = BASE + '/__anest-etat.json';
const HASHES_KEY = BASE + '/__anest-empreintes.json';
const FIRST_VISIT_TIMEOUT_MS = 10000;
const CONCURRENCY = 4;
const RETRIES = 3;
const MAX_ERRORS = 10;

const CORE_MAP = new Map(CORE.map(([url, size, hash]) => [url, { size, hash }]));
const MEDIA_MAP = new Map(MEDIA.map(([url, size, hash]) => [url, { size, hash }]));

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function sha256Prefix(buffer) {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', buffer));
  let hex = '';
  for (let i = 0; i < 8; i++) hex += digest[i].toString(16).padStart(2, '0');
  return hex;
}

function describe(error) {
  if (error && error.name === 'TypeError') return 'réseau indisponible';
  return error && error.message ? error.message : String(error);
}

/* ---------- Messages aux pages ---------- */

async function broadcast(message) {
  const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  for (const client of list) client.postMessage({ ...message, version: VERSION });
}

const progress = { phase: null, running: false, done: 0, total: 0, bytes: 0, totalBytes: 0, failed: 0 };
let lastReport = 0;
function report(force) {
  const now = Date.now();
  if (!force && now - lastReport < 250) return;
  lastReport = now;
  broadcast({ type: 'progress', ...progress });
}

/* ---------- Journal d'état (erreurs), lisible aussi par la page sans service worker ---------- */

async function readState() {
  try {
    const response = await (await caches.open(STATE_CACHE)).match(STATE_KEY);
    if (response) return await response.json();
  } catch {
    /* état illisible : repartir d'un état vide */
  }
  return { active: null, previous: null, errors: [] };
}

async function writeState(state) {
  const cache = await caches.open(STATE_CACHE);
  await cache.put(STATE_KEY, new Response(JSON.stringify(state), { headers: { 'content-type': 'application/json' } }));
}

async function logError(phase, message) {
  const state = await readState();
  state.errors = [{ at: new Date().toISOString(), version: VERSION, phase, message }, ...(state.errors || [])].slice(0, MAX_ERRORS);
  await writeState(state);
  await broadcast({ type: 'error', phase, message });
}

/* ---------- Téléchargement contrôlé et reprenable ---------- */

/**
 * Retire la marque « redirigée » d'une réponse. Cloudflare redirige /index.html vers / : la réponse obtenue
 * est bonne, mais les navigateurs refusent d'ouvrir une page fournie par un service worker avec cette marque
 * (Safari : « Response served by service worker has redirections »). Les autres réponses restent intactes.
 */
async function withoutRedirect(response) {
  if (!response.redirected) return response;
  return new Response(await response.arrayBuffer(), { status: response.status, statusText: response.statusText, headers: response.headers });
}

/** Une version déjà installée a-t-elle gardé une page d'accueil « redirigée », donc impossible à ouvrir ? */
async function brokenShell() {
  for (const name of await caches.keys()) {
    if (!name.startsWith(PREFIX) || name === CACHE) continue;
    const shell = await (await caches.open(name)).match(INDEX);
    if (shell && shell.redirected) return true;
  }
  return false;
}

/** Télécharge un fichier et vérifie son empreinte (bonne version, non tronqué). */
async function download(url, hash) {
  let lastError;
  for (let attempt = 0; attempt < RETRIES; attempt++) {
    try {
      // 1er essai : revalidation auprès du serveur (jamais une copie périmée du cache HTTP) ; ensuite : rechargement complet.
      const response = await fetch(url, { cache: attempt === 0 ? 'no-cache' : 'reload', credentials: 'same-origin' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const actual = await sha256Prefix(await response.clone().arrayBuffer());
      if (actual !== hash) throw new Error(`contenu d'une autre version (empreinte ${actual}, attendue ${hash})`);
      // Réponse d'origine conservée (et non une copie reconstruite) : le navigateur y attache le code
      // JavaScript précompilé. Mesuré : environ 350 ms de démarrage gagnés sur un téléphone moyen.
      return await withoutRedirect(response);
    } catch (error) {
      lastError = error;
      if (attempt < RETRIES - 1) await sleep(400 * 2 ** attempt);
    }
  }
  throw new Error(`${url.slice(BASE.length) || '/'} : ${describe(lastError)}`);
}

/* Registre des empreintes vérifiées, un par cache ({ chemin: empreinte }), gardé en mémoire et écrit
   par lots. Un fichier présent mais absent du registre est considéré comme manquant (prudence). */
const registers = new Map();
async function hashesOf(cacheName) {
  if (!registers.has(cacheName)) {
    registers.set(
      cacheName,
      (async () => {
        try {
          const response = await (await caches.open(cacheName)).match(HASHES_KEY);
          return response ? await response.json() : {};
        } catch {
          return {};
        }
      })(),
    );
  }
  return registers.get(cacheName);
}
const writes = new Map();
function saveHashes(cacheName) {
  const previous = writes.get(cacheName) || Promise.resolve();
  const next = previous.then(async () => {
    const hashes = await hashesOf(cacheName);
    const cache = await caches.open(cacheName);
    await cache.put(HASHES_KEY, new Response(JSON.stringify(hashes), { headers: { 'content-type': 'application/json' } }));
  });
  writes.set(cacheName, next.catch(() => {}));
  return next;
}

/** Fichiers réellement présents dans le cache ET enregistrés avec la bonne empreinte. */
async function present(cache, cacheName, entries) {
  const keys = new Set((await cache.keys()).map((request) => new URL(request.url).pathname));
  const hashes = await hashesOf(cacheName);
  return new Set(entries.filter(([url, , hash]) => keys.has(url) && hashes[url] === hash).map(([url]) => url));
}

/** Copie conforme déjà présente dans un autre cache (fichier inchangé d'une version à l'autre). */
async function reusable(others, url, hash) {
  for (const { cache, hashes } of others) {
    if (hashes[url] !== hash) continue;
    const response = await cache.match(url);
    if (response) return withoutRedirect(response);
  }
  return null;
}

/** Complète un cache : ne télécharge que les fichiers absents (reprise après interruption). */
async function fill(cacheName, entries, phase) {
  const cache = await caches.open(cacheName);
  const ok = await present(cache, cacheName, entries);
  const hashes = await hashesOf(cacheName);
  const queue = entries.filter(([url]) => !ok.has(url));
  const sizeOf = (list) => list.reduce((sum, [, size]) => sum + size, 0);
  Object.assign(progress, {
    phase,
    running: true,
    total: entries.length,
    done: entries.length - queue.length,
    totalBytes: sizeOf(entries),
    bytes: sizeOf(entries) - sizeOf(queue),
    failed: 0,
  });
  report(true);
  const names = (await caches.keys()).filter((name) => name.startsWith(PREFIX) && name !== cacheName && name !== STATE_CACHE);
  const others = await Promise.all(names.map(async (name) => ({ cache: await caches.open(name), hashes: await hashesOf(name) })));
  const failures = [];
  const worker = async () => {
    while (queue.length) {
      const [url, size, hash] = queue.shift();
      try {
        const response = (await reusable(others, url, hash)) || (await download(url, hash));
        await cache.put(url, response);
        hashes[url] = hash;
        progress.done += 1;
        progress.bytes += size;
        if (progress.done % 20 === 0) saveHashes(cacheName);
      } catch (error) {
        failures.push(describe(error));
        progress.failed += 1;
      }
      report(false);
    }
  };
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  await saveHashes(cacheName);
  progress.running = false;
  report(true);
  return failures;
}

function summary(failures, what) {
  return `${failures.length} ${what} non téléchargé(s) : ${failures.slice(0, 3).join(' ; ')}${failures.length > 3 ? '…' : ''}`;
}

/* ---------- Documents en arrière-plan ---------- */

let mediaRun = null;
let mediaComplete = false;
function startMedia() {
  if (mediaRun || !MEDIA.length || mediaComplete) return mediaRun || Promise.resolve();
  // Ne démarre qu'une fois l'application installée : la priorité va aux fichiers indispensables.
  mediaRun = (async () => {
    const failures = await fill(MEDIA_CACHE, MEDIA, 'documents');
    mediaComplete = failures.length === 0;
    if (failures.length) await logError('documents', summary(failures, 'document(s)'));
    await broadcast({ type: 'media-done', failed: failures.length });
  })()
    .catch((error) => logError('documents', describe(error)))
    .finally(() => {
      mediaRun = null;
    });
  return mediaRun;
}

/* ---------- Cycle de vie ---------- */

let activatedHere = false;
/** Rôle de ce service worker : celui qui sert l'application (« active ») ou une version en attente. */
function role() {
  const reg = self.registration;
  const me = self.serviceWorker; // navigateurs récents
  if (me) return me === reg.active ? 'active' : me === reg.waiting ? 'waiting' : 'installing';
  if (activatedHere || (!reg.waiting && !reg.installing)) return 'active';
  return reg.active ? 'waiting' : 'installing';
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const failures = await fill(CACHE, CORE, 'installation');
      if (failures.length) {
        const message = summary(failures, "fichier(s) de l'application");
        await logError('installation', message);
        // Installation refusée : la version en place reste utilisée. Les fichiers déjà obtenus sont gardés
        // pour la tentative suivante (reprise).
        throw new Error(message);
      }
      // Version en place impossible à ouvrir : aucune page ne pourra demander la mise à jour, elle est donc
      // appliquée d'office (seule exception à la règle « pas d'activation forcée »).
      if (await brokenShell()) await self.skipWaiting();
    })(),
  );
});

/** Supprime les anciennes versions. Par défaut, garde la précédente (pages encore ouvertes sur un autre onglet). */
async function cleanup(keepPrevious) {
  const state = await readState();
  const keep = new Set([CACHE, MEDIA_CACHE, STATE_CACHE]);
  if (keepPrevious && state.previous) keep.add(PREFIX + state.previous);
  const names = await caches.keys();
  const old = names.filter((name) => name.startsWith(PREFIX) && !keep.has(name));
  old.forEach((name) => registers.delete(name));
  await Promise.all(old.map((name) => caches.delete(name)));
  if (!keepPrevious) {
    // Documents qui ne font plus partie de l'application : retirés.
    const media = await caches.open(MEDIA_CACHE);
    const hashes = await hashesOf(MEDIA_CACHE);
    for (const request of await media.keys()) {
      const path = new URL(request.url).pathname;
      if (path === HASHES_KEY || MEDIA_MAP.has(path)) continue;
      await media.delete(request);
      delete hashes[path];
    }
    await saveHashes(MEDIA_CACHE);
  }
}

self.addEventListener('activate', (event) => {
  activatedHere = true;
  event.waitUntil(
    (async () => {
      const state = await readState();
      if (state.active !== VERSION) {
        state.previous = state.active;
        state.active = VERSION;
        await writeState(state);
      }
      await cleanup(true);
      await self.clients.claim();
      await broadcast({ type: 'activated' });
    })(),
  );
  // Documents : démarrés sans retarder l'activation ; la page relance (« hello ») si le navigateur
  // interrompt le service worker en cours de route.
  setTimeout(startMedia, 0);
});

self.addEventListener('message', (event) => {
  const data = event.data || {};
  const port = event.ports && event.ports[0];
  const reply = (payload) => (port ? port.postMessage(payload) : event.source && event.source.postMessage(payload));
  switch (data.type) {
    case 'SKIP_WAITING':
      // Demandé par la page : au lancement (aucune session en cours) ou par l'utilisateur.
      self.skipWaiting();
      break;
    case 'status':
      event.waitUntil(status(Boolean(data.verify)).then(reply, (error) => reply({ type: 'status', error: describe(error) })));
      break;
    case 'download':
      event.waitUntil(role() === 'active' ? startMedia() : Promise.resolve());
      break;
    case 'hello':
      // Page à jour et seule ouverte : les anciennes versions peuvent partir ; documents complétés.
      event.waitUntil(
        (async () => {
          if (role() !== 'active') return;
          const windows = await self.clients.matchAll({ type: 'window' });
          if (data.build === VERSION && windows.length <= 1) await cleanup(false);
          await startMedia();
        })(),
      );
      break;
    case 'clear-errors':
      event.waitUntil(readState().then((state) => writeState({ ...state, errors: [] })).then(() => reply({ type: 'cleared' })));
      break;
    default:
  }
});

/* ---------- État réel du cache ---------- */

async function inspect(cacheName, entries, deep) {
  const cache = await caches.open(cacheName);
  const keys = new Set((await cache.keys()).map((request) => new URL(request.url).pathname));
  const hashes = await hashesOf(cacheName);
  let count = 0;
  let bytes = 0;
  let corrupt = 0;
  const missing = [];
  for (const [url, size, hash] of entries) {
    let ok = keys.has(url) && hashes[url] === hash;
    if (ok && deep) {
      // Vérification approfondie : contenu relu et empreinte recalculée.
      const response = await cache.match(url);
      if (!response || (await sha256Prefix(await response.arrayBuffer())) !== hash) {
        corrupt += 1;
        mediaComplete = false;
        await cache.delete(url); // sera téléchargé de nouveau
        delete hashes[url];
        ok = false;
      }
    }
    if (ok) {
      count += 1;
      bytes += size;
    } else if (missing.length < 5) missing.push(url.slice(BASE.length));
  }
  if (corrupt) await saveHashes(cacheName);
  const totalBytes = entries.reduce((sum, [, size]) => sum + size, 0);
  return { total: entries.length, present: count, bytes, totalBytes, missing, corrupt };
}

async function status(deep) {
  const core = await inspect(CACHE, CORE, deep);
  const media = await inspect(MEDIA_CACHE, MEDIA, deep);
  const state = await readState();
  const current = role();
  // Fichiers indispensables manquants (stockage purgé, contrôle d'intégrité) : réparation en arrière-plan.
  if (current === 'active' && core.present < core.total) fill(CACHE, CORE, 'réparation').then((f) => f.length && logError('réparation', summary(f, 'fichier(s)')));
  return {
    type: 'status',
    version: VERSION,
    role: current,
    core,
    media,
    running: progress.running ? { ...progress } : null,
    errors: state.errors || [],
    caches: (await caches.keys()).filter((name) => name.startsWith(PREFIX)),
  };
}

/* ---------- Réponses ---------- */

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('délai dépassé')), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

/** Page de secours : aucune version de l'application n'est encore disponible sur l'appareil. */
function offlinePage(reason) {
  const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Anest Lenval — hors connexion</title><meta name="theme-color" content="#000000">
<style>html,body{margin:0;height:100%;background:#000000;color:#FFFFFF;font:16px/1.5 -apple-system,system-ui,sans-serif}
main{padding:calc(env(safe-area-inset-top) + 48px) 24px 24px;max-width:520px;margin:auto}h1{font-size:22px;margin:0 0 12px}
p{color:#ABA6BF}button{margin-top:16px;min-height:48px;padding:0 24px;border-radius:12px;border:0;background:#A78BFA;color:#000;font-size:16px;font-weight:600}</style></head>
<body><main><h1>Anest Lenval n’est pas encore disponible hors connexion</h1>
<p>${reason}</p><p>Ouvrez l’application une fois avec une connexion : elle sera ensuite utilisable sans réseau.</p>
<button onclick="location.reload()">Réessayer</button></main></body></html>`;
  return new Response(html, { status: 503, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
}

async function anyShell() {
  const shell = (await (await caches.open(CACHE)).match(INDEX)) || (await caches.match(INDEX));
  return shell && withoutRedirect(shell);
}

function isHtml(response) {
  return (response.headers.get('content-type') || '').includes('text/html');
}

async function navigate(request) {
  // Application installée : la page vient du cache de CETTE version, avec ses propres scripts (cohérence),
  // sans attendre le réseau (démarrage rapide, y compris en wifi hospitalier instable).
  // Les documents manquants sont complétés à la demande de la page, une fois l'écran affiché (« hello ») :
  // rien ne concurrence le démarrage.
  const shell = await (await caches.open(CACHE)).match(INDEX);
  if (shell) return withoutRedirect(shell);
  // Pas encore installée (première visite) : réseau, puis toute version en cache, puis page de secours.
  try {
    const response = await withTimeout(fetch(request), FIRST_VISIT_TIMEOUT_MS);
    // Redirection du serveur (/index.html → /) : transmise telle quelle, le navigateur la suit lui-même.
    if (response.type === 'opaqueredirect') return response;
    // GitHub Pages renvoie l'application (404.html) avec le code 404 pour les liens directs.
    if (response.ok || (response.status === 404 && isHtml(response))) return response;
    return (await anyShell()) || offlinePage(`Le serveur a répondu par une erreur (HTTP ${response.status}).`);
  } catch {
    return (await anyShell()) || offlinePage('Aucune connexion au réseau.');
  }
}

async function keepMedia(path, expected, response) {
  try {
    if ((await sha256Prefix(await response.clone().arrayBuffer())) !== expected.hash) return;
    const cache = await caches.open(MEDIA_CACHE);
    await cache.put(path, response);
    (await hashesOf(MEDIA_CACHE))[path] = expected.hash;
    await saveHashes(MEDIA_CACHE);
  } catch {
    /* mise en cache facultative */
  }
}

async function asset(event, path) {
  const media = MEDIA_MAP.get(path);
  const own = await caches.open(media ? MEDIA_CACHE : CACHE);
  let cached = await own.match(path);
  // Base maladies rares (nom de fichier fixe) : une copie d'une autre version n'est servie qu'en dernier recours.
  if (cached && media && (await hashesOf(MEDIA_CACHE))[path] !== media.hash) cached = null;
  if (cached) return cached;
  const older = await caches.match(path); // autre version encore présente sur l'appareil
  let response;
  try {
    response = await fetch(event.request);
  } catch {
    return older || Response.error();
  }
  if (response.ok) {
    if (media) event.waitUntil(keepMedia(path, media, response.clone()));
    return response;
  }
  // Erreur HTTP (fichier retiré du serveur, panne) : une copie locale vaut mieux qu'une page d'erreur.
  return older || response;
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (BASE && url.pathname !== BASE && !url.pathname.startsWith(BASE + '/')) return;
  if (url.pathname === BASE + '/sw.js') return;
  const known = CORE_MAP.has(url.pathname) || MEDIA_MAP.has(url.pathname);
  if (request.mode === 'navigate' && !(known && url.pathname !== INDEX)) {
    event.respondWith(navigate(request));
    return;
  }
  event.respondWith(asset(event, url.pathname));
});
