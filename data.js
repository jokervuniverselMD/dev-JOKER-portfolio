window.DATA = {
 nom: "Darbens Sterlin",
 pseudo: "Joker développeur",
 nomDossier: "portfolio-joker-realiste-3d",
 accroche: "Je manie le code et j’explore la cybersécurité.",
 apropos: "Je suis Darbens Sterlin, alias Joker développeur. J’aime comprendre comment les choses fonctionnent, les construire avec du code et apprendre à les protéger. La cybersécurité me passionne : je la pratique dans un esprit éthique, avec autorisation.",
 photo: "images/joker.jpg",
 tiktok: "https://tiktok.com/@jokertec.dev",
 whatsapp: "https://whatsapp.com/channel/0029VbDxbVnDTkK6xgnh7L1L",
 contact: "b64:KzUwOTQ0NTY1ODU5LCs1MDk1NTU1MDA2Ng==",
 message: "Salut Joker ! J’ai vu ton portfolio et je voudrais te parler.",
 github: "",
 email: "",
 competences: "HTML, CSS, JavaScript, Java, C++, Python, PHP, SQL, Git, Linux, Réseaux, Cybersécurité",
 projets: [
  {titre:"Ce portfolio", texte:"Un univers 3D fait en HTML, CSS et JavaScript, avec une navigation en profondeur et des cartes interactives.", lien:""},
  {titre:"Projet à venir", texte:"À remplir depuis la page admin.", lien:""}
 ],
 sujets: [
  {titre:"Sites web", texte:"Créer des pages et des portfolios clairs, rapides et adaptés au téléphone."},
  {titre:"Programmation", texte:"Écrire du code en Java, C++, Python et JavaScript pour résoudre des problèmes."},
  {titre:"Cybersécurité", texte:"Apprendre à protéger les comptes, les sites et les données, toujours avec autorisation."},
  {titre:"Réseaux et Linux", texte:"Comprendre comment les machines communiquent et se configurent."},
  {titre:"Conseils sécurité", texte:"Un mot de passe différent par compte, la double authentification et des mises à jour régulières."},
  {titre:"Communauté", texte:"Partager sur TikTok et sur la chaîne WhatsApp."}
 ],
 commandes: [
  {titre:"Vérifier un projet", commande:"python3 tools/check_portfolio.py", texte:"Contrôle les fichiers obligatoires, les ressources et la syntaxe JavaScript avant un envoi GitHub."},
  {titre:"Démarrer un aperçu local", commande:"python3 -m http.server 3000", texte:"Lance un serveur statique local pour tester le portfolio sans ouvrir directement les fichiers."},
  {titre:"Préparer Git", commande:"git status && git add . && git commit -m \"update portfolio\"", texte:"Vérifie les changements puis prépare une version claire dans Git."},
  {titre:"Créer une archive", commande:"zip -r portfolio-joker-realiste-3d.zip . -x '.git/*'", texte:"Crée un ZIP propre à envoyer ou à conserver, sans inclure l’historique Git."}
 ],
 codes: [
  {titre:"HTML", code:"<h1>Salut, univers</h1>"},
  {titre:"CSS", code:".carte {\n  transform: translateZ(24px);\n  box-shadow: 0 24px 60px #0008;\n}"},
  {titre:"JavaScript", code:"console.log(\"Salut, univers\");"},
  {titre:"Python", code:"def saluer(nom: str) -> str:\n    return f\"Salut, {nom}!\"\n\nprint(saluer(\"Joker\"))"},
  {titre:"Java", code:"public class Main {\n  public static void main(String[] a) {\n    System.out.println(\"Salut, univers\");\n  }\n}"},
  {titre:"C++", code:"#include <iostream>\nint main() {\n  std::cout << \"Salut, univers\\n\";\n}"}
 ]
};
