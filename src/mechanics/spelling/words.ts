// Catalogue des mots invariables du CE1 (séries 1 à 8 de la liste de la classe). Contenu pédagogique : relire avec soin (voir rapport).
import type { WordId } from '../../engine/types';
import type { WordEntry } from './types';

export const WORDS: Record<WordId, WordEntry> = {
  apres: {
    text: 'après',
    misspellings: { 1: ['aprai', 'aprait'], 2: ['apprès', 'aprè'], 3: ['aprés', 'apres'] },
    gaps: [{ before: 'apr', missing: 'è', after: 's', distractors: ['é', 'ê', 'e'] }],
    sentences: [
      'Le dessert arrive ___ le repas.',
      'On se lave les mains ___ avoir joué dehors.',
      'Elle range ses jouets ___ le jeu.',
    ],
  },
  aupres: {
    text: 'auprès',
    misspellings: { 1: ['opré', 'aupray'], 2: ['oprès', 'aupré'], 3: ['auprés', 'aupres'] },
    gaps: [
      { before: 'aupr', missing: 'è', after: 's', distractors: ['é', 'ê', 'e'] },
      { before: '', missing: 'au', after: 'près', distractors: ['o', 'eau', 'ô'] },
    ],
    sentences: [
      'Reste ___ de moi dans le magasin.',
      'Le chien dort ___ de sa maîtresse.',
      'Assieds-toi ___ de ton frère.',
    ],
  },
  aussi: {
    text: 'aussi',
    misspellings: { 1: ['ossi', 'ocie'], 2: ['auci', 'ausi'], 3: ['aussis', 'aussie'] },
    gaps: [{ before: 'au', missing: 'ss', after: 'i', distractors: ['s', 'c', 'sc'] }],
    sentences: [
      "Moi ___, j'aime les fraises.",
      'Il est grand et ___ très fort.',
      "J'aime le foot et ___ le vélo.",
    ],
  },
  aussitot: {
    text: 'aussitôt',
    misspellings: { 1: ['ossito', 'aucitô'], 2: ['ausitôt', 'aussitau'], 3: ['aussitot', 'aussitôts'] },
    gaps: [
      { before: 'au', missing: 'ss', after: 'itôt', distractors: ['s', 'c', 'sc'] },
      { before: 'aussit', missing: 'ô', after: 't', distractors: ['o', 'ê', 'eau'] },
    ],
    sentences: [
      'Viens ___ que la cloche sonne.',
      'Il a répondu ___ à la maîtresse.',
      'Le chat s’est caché ___ sous le lit.',
    ],
  },
  assez: {
    text: 'assez',
    misspellings: { 1: ['acer', 'asé'], 2: ['assé', 'asser'], 3: ['asez', 'assés'] },
    gaps: [{ before: 'asse', missing: 'z', after: '', distractors: ['s', 'r', 't'] }],
    sentences: [
      "J'ai ___ mangé, merci.",
      'Il fait ___ chaud aujourd’hui.',
      'Tu as ___ joué, il faut ranger.',
    ],
  },
  afin: {
    text: 'afin',
    misspellings: { 1: ['afain', 'afein'], 2: ['aphin', 'afint'], 3: ['affin', 'afins'] },
    gaps: [{ before: 'a', missing: 'f', after: 'in', distractors: ['ff', 'ph', 'v'] }],
    sentences: [
      'Je mets mon manteau ___ de ne pas avoir froid.',
      'Elle se dépêche ___ de ne pas être en retard.',
      'Il s’entraîne tous les jours ___ de progresser.',
    ],
  },
  aujourdhui: {
    text: "aujourd'hui",
    misspellings: { 1: ['ojourdhui', "oujourd'ui"], 2: ["aujourd'ui", "ojourd'hui"], 3: ['aujourdhui', "aujourd'huit"] },
    gaps: [
      { before: '', missing: 'au', after: "jourd'hui", distractors: ['o', 'eau', 'ô'] },
      { before: "aujour", missing: "d'h", after: 'ui', distractors: ['d', 'dh', 'th'] },
    ],
    sentences: [
      'Nous allons à la piscine ___.',
      'Il fait beau ___.',
      'C’est l’anniversaire de mamie ___.',
    ],
  },
  autour: {
    text: 'autour',
    misspellings: { 1: ['otoure', 'ohtour'], 2: ['otour', 'autoure'], 3: ['autours', 'hautour'] },
    gaps: [
      { before: '', missing: 'au', after: 'tour', distractors: ['o', 'eau', 'ô'] },
      { before: 'au', missing: 't', after: 'our', distractors: ['tt', 'd', 'th'] },
    ],
    sentences: [
      'Les enfants courent ___ de l’arbre.',
      'Assieds-toi ___ de la table.',
      'Ils dansent ___ du feu.',
    ],
  },
  autant: {
    text: 'autant',
    misspellings: { 1: ['otan', 'ottent'], 2: ['otant', 'autent'], 3: ['autand', 'autans'] },
    gaps: [
      { before: '', missing: 'au', after: 'tant', distractors: ['o', 'eau', 'ô'] },
      { before: 'autan', missing: 't', after: '', distractors: ['d', 's', 'x'] },
    ],
    sentences: [
      'Il a ___ de billes que son copain.',
      "Je n'ai jamais eu ___ de bonbons !",
      'Elle court ___ que son frère.',
    ],
  },
  autrefois: {
    text: 'autrefois',
    misspellings: { 1: ['otrefoi', 'autrfoa'], 2: ['otrefois', 'autrefoit'], 3: ['autrefoie', 'autrfois'] },
    gaps: [
      { before: 'au', missing: 'tre', after: 'fois', distractors: ['tr', 'ter', 'der'] },
      { before: 'autre', missing: 'f', after: 'ois', distractors: ['ph', 'v', 'ff'] },
    ],
    sentences: [
      'Les enfants jouaient ___ dans la rue.',
      "Il n'y avait pas de voitures ___.",
      'On écrivait ___ des lettres à la main.',
    ],
  },
  alors: {
    text: 'alors',
    misspellings: { 1: ['alaure', 'allaur'], 2: ['allors', 'alore'], 3: ['alor', 'alort'] },
    gaps: [
      { before: 'al', missing: 'o', after: 'rs', distractors: ['au', 'eau', 'ô'] },
      { before: 'alor', missing: 's', after: '', distractors: ['t', 'd', 'x'] },
    ],
    sentences: [
      'Il pleut, ___ je prends mon parapluie.',
      'Tu as fini ? ___ viens jouer !',
      'Le chat a eu peur, ___ il s’est sauvé.',
    ],
  },
  autrement: {
    text: 'autrement',
    misspellings: { 1: ['otreman', 'autreuman'], 2: ['otrement', 'autremant'], 3: ['autremen', 'autrements'] },
    gaps: [
      { before: '', missing: 'au', after: 'trement', distractors: ['o', 'eau', 'ô'] },
      { before: 'autrem', missing: 'en', after: 't', distractors: ['an', 'em', 'am'] },
    ],
    sentences: [
      'Mets ton manteau, ___ tu auras froid.',
      'Dépêche-toi, ___ nous serons en retard.',
      'Essaie de faire ___, ce sera plus facile.',
    ],
  },
  avant: {
    text: 'avant',
    misspellings: { 1: ['avhan', 'havand'], 2: ['avand', 'avans'], 3: ['avan', 'avants'] },
    gaps: [
      { before: 'av', missing: 'an', after: 't', distractors: ['en', 'em', 'am'] },
      { before: 'avan', missing: 't', after: '', distractors: ['d', 's', 'x'] },
    ],
    sentences: [
      'Je me lave les mains ___ de manger.',
      'Il arrive toujours ___ moi.',
      'Range ta chambre ___ le dîner.',
    ],
  },
  avec: {
    text: 'avec',
    misspellings: { 1: ['avèque', 'aveck'], 2: ['aveque', 'avek'], 3: ['avecq', 'avèc'] },
    gaps: [
      { before: 'av', missing: 'e', after: 'c', distractors: ['è', 'é', 'ai'] },
      { before: 'ave', missing: 'c', after: '', distractors: ['k', 'que', 'q'] },
    ],
    sentences: ['Je joue ___ mon frère.', 'Elle mange sa soupe ___ une cuillère.', 'Viens ___ nous au parc !'],
  },
  beaucoup: {
    text: 'beaucoup',
    misspellings: { 1: ['bokou', 'baucou'], 2: ['bocoup', 'beaucout'], 3: ['beaucou', 'beaucoups'] },
    gaps: [
      { before: 'b', missing: 'eau', after: 'coup', distractors: ['o', 'au', 'ô'] },
      { before: 'beaucou', missing: 'p', after: '', distractors: ['t', 's', 'd'] },
    ],
    sentences: [
      'Il y a ___ de monde au marché.',
      "J'aime ___ les crêpes.",
      'Merci ___ pour ton cadeau !',
    ],
  },
  bien: {
    text: 'bien',
    misspellings: { 1: ['bein', 'biain'], 2: ['biin', 'byen'], 3: ['bient', 'bienn'] },
    gaps: [{ before: 'bi', missing: 'en', after: '', distractors: ['in', 'ein', 'ain'] }],
    sentences: ['Je dors ___ dans mon lit.', 'Elle chante très ___.', 'Tu as ___ travaillé.'],
  },
  bientot: {
    text: 'bientôt',
    misspellings: { 1: ['biintô', 'bientau'], 2: ['biento', 'bientaut'], 3: ['bientot', 'bientôts'] },
    gaps: [
      { before: 'bient', missing: 'ô', after: 't', distractors: ['o', 'au', 'eau'] },
      { before: 'bi', missing: 'en', after: 'tôt', distractors: ['in', 'ain', 'an'] },
    ],
    sentences: ['Ce sera ___ les vacances !', 'À ___, les amis !', 'Le bus va arriver ___.'],
  },
  car: {
    text: 'car',
    misspellings: { 1: ['kar', 'quare'], 2: ['care', 'quar'], 3: ['card', 'carr'] },
    gaps: [
      { before: '', missing: 'c', after: 'ar', distractors: ['k', 'qu', 'q'] },
      { before: 'ca', missing: 'r', after: '', distractors: ['re', 'rt', 'rd'] },
    ],
    sentences: [
      'Je mets un pull ___ il fait froid.',
      'Elle rit ___ le clown est drôle.',
      'Il dort ___ il est fatigué.',
    ],
  },
  ceci: {
    text: 'ceci',
    misspellings: { 1: ['sessi', 'ceussi'], 2: ['cessi', 'sesi'], 3: ['ceçi', 'seci'] },
    gaps: [
      { before: '', missing: 'c', after: 'eci', distractors: ['s', 'ss', 'ç'] },
      { before: 'ce', missing: 'c', after: 'i', distractors: ['s', 'ss', 'ç'] },
    ],
    sentences: [
      "Regarde ___ : c'est un nid d'oiseau.",
      "Prends ___, c'est pour toi.",
      'Lis ___ avant de commencer.',
    ],
  },
  cela: {
    text: 'cela',
    misspellings: { 1: ['sella', 'ceulas'], 2: ['sela', 'cella'], 3: ['celà', 'çela'] },
    gaps: [
      { before: '', missing: 'c', after: 'ela', distractors: ['s', 'ss', 'ç'] },
      { before: 'cel', missing: 'a', after: '', distractors: ['à', 'as', 'ah'] },
    ],
    sentences: ['Tout ___ est à moi.', 'Je ne veux pas ___ !', 'Qui a fait ___ ?'],
  },
  // Période 2 (séries 5 à 8, liste de la classe du 29/11/2026).
  cependant: {
    text: 'cependant',
    misspellings: { 1: ['sepandan', 'ceupendent'], 2: ['sependant', 'cependent'], 3: ['cepandant', 'cependans'] },
    gaps: [
      { before: '', missing: 'c', after: 'ependant', distractors: ['s', 'ss', 'ç'] },
      { before: 'cep', missing: 'en', after: 'dant', distractors: ['an', 'em', 'am'] },
    ],
    sentences: [
      'Il pleut, ___ nous allons au parc.',
      'Le gâteau est petit, ___ il est délicieux.',
      'Elle est fatiguée, ___ elle finit son dessin.',
    ],
  },
  chez: {
    text: 'chez',
    misspellings: { 1: ['ché', 'chai'], 2: ['cher', 'chet'], 3: ['ches', 'chés'] },
    gaps: [
      { before: 'che', missing: 'z', after: '', distractors: ['s', 'r', 't'] },
    ],
    sentences: [
      'Ce soir, je dors ___ ma mamie.',
      'Nous allons ___ le docteur.',
      'Viens jouer ___ moi mercredi !',
    ],
  },
  comme: {
    text: 'comme',
    misspellings: { 1: ['kome', 'comeu'], 2: ['come', 'comm'], 3: ['commes', 'comé'] },
    gaps: [
      { before: 'co', missing: 'mm', after: 'e', distractors: ['m', 'n', 'nm'] },
    ],
    sentences: [
      'Il court vite ___ un lapin.',
      'Elle est rouge ___ une tomate.',
      'Je voudrais un vélo ___ le tien.',
    ],
  },
  comment: {
    text: 'comment',
    misspellings: { 1: ['koman', 'comen'], 2: ['comman', 'commant'], 3: ['comments', 'coment'] },
    gaps: [
      { before: 'co', missing: 'mm', after: 'ent', distractors: ['m', 'n', 'nm'] },
      { before: 'comm', missing: 'en', after: 't', distractors: ['an', 'em', 'am'] },
    ],
    sentences: [
      'Dis-moi ___ tu t’appelles.',
      'Je ne sais pas ___ faire ce nœud.',
      'Montre-moi ___ tu dessines un chat.',
    ],
  },
  dans: {
    text: 'dans',
    misspellings: { 1: ['danz', 'dhan'], 2: ['dens', 'dant'], 3: ['dan', 'dants'] },
    gaps: [
      { before: 'd', missing: 'an', after: 's', distractors: ['en', 'em', 'am'] },
      { before: 'dan', missing: 's', after: '', distractors: ['t', 'd', 'x'] },
    ],
    sentences: [
      'Le poisson nage ___ son bocal.',
      'Range tes crayons ___ ta trousse.',
      'Il y a un oiseau ___ l’arbre.',
    ],
  },
  dedans: {
    text: 'dedans',
    misspellings: { 1: ['deudan', 'dedanz'], 2: ['dedens', 'dedant'], 3: ['dedan', 'dédans'] },
    gaps: [
      { before: 'ded', missing: 'an', after: 's', distractors: ['en', 'em', 'am'] },
      { before: 'deda', missing: 'ns', after: '', distractors: ['n', 'nt', 'nd'] },
    ],
    sentences: [
      'Ouvre la boîte, il y a une surprise ___.',
      'Il fait froid, restons ___ ce matin.',
      'Le sac est vide, il n’y a rien ___.',
    ],
  },
  dehors: {
    text: 'dehors',
    misspellings: { 1: ['deor', 'deuhor'], 2: ['deors', 'dehore'], 3: ['dehor', 'déhors'] },
    gaps: [
      { before: 'deh', missing: 'o', after: 'rs', distractors: ['au', 'eau', 'ô'] },
      { before: 'dehor', missing: 's', after: '', distractors: ['t', 'd', 'e'] },
    ],
    sentences: [
      'Il fait beau, allons jouer ___.',
      'Le chat veut sortir ___.',
      'Mets ton manteau, il fait froid ___.',
    ],
  },
  deja: {
    text: 'déjà',
    misspellings: { 1: ['dèjat', 'dégea'], 2: ['dégà', 'déjas'], 3: ['déja', 'dejà'] },
    gaps: [
      { before: 'd', missing: 'é', after: 'jà', distractors: ['è', 'ê', 'e'] },
      { before: 'déj', missing: 'à', after: '', distractors: ['a', 'â', 'as'] },
    ],
    sentences: [
      'Tu as ___ fini tes devoirs ?',
      'Il est ___ huit heures, dépêche-toi !',
      'J’ai ___ vu ce film.',
    ],
  },
  depuis: {
    text: 'depuis',
    misspellings: { 1: ['deupui', 'dpuie'], 2: ['depui', 'depuix'], 3: ['dépuis', 'depuit'] },
    gaps: [
      { before: 'depui', missing: 's', after: '', distractors: ['t', 'x', 'e'] },
      { before: 'd', missing: 'e', after: 'puis', distractors: ['é', 'è', 'eu'] },
    ],
    sentences: [
      'Il neige ___ ce matin.',
      'Je t’attends ___ longtemps !',
      'Elle apprend le piano ___ un an.',
    ],
  },
  dessous: {
    text: 'dessous',
    misspellings: { 1: ['deçou', 'dessoue'], 2: ['desous', 'dessout'], 3: ['dessou', 'déssous'] },
    gaps: [
      { before: 'de', missing: 'ss', after: 'ous', distractors: ['s', 'c', 'ç'] },
      { before: 'dessou', missing: 's', after: '', distractors: ['t', 'x', 'e'] },
    ],
    sentences: [
      'Soulève le coussin, ta balle est ___.',
      'Le lit est haut, le chat se cache ___.',
      'Retourne la boîte, le prix est écrit ___.',
    ],
  },
  dessus: {
    text: 'dessus',
    misspellings: { 1: ['deçu', 'dessue'], 2: ['desus', 'dessut'], 3: ['dessu', 'déssus'] },
    gaps: [
      { before: 'de', missing: 'ss', after: 'us', distractors: ['s', 'c', 'ç'] },
      { before: 'dessu', missing: 's', after: '', distractors: ['t', 'x', 'e'] },
    ],
    sentences: [
      'Voici une chaise, assieds-toi ___.',
      'Le gâteau est prêt, plante les bougies ___.',
      'Attention à la flaque, ne marche pas ___ !',
    ],
  },
  devant: {
    text: 'devant',
    misspellings: { 1: ['deuvan', 'dvan'], 2: ['devent', 'devand'], 3: ['devan', 'dévant'] },
    gaps: [
      { before: 'dev', missing: 'an', after: 't', distractors: ['en', 'em', 'am'] },
      { before: 'devan', missing: 't', after: '', distractors: ['d', 's', 'x'] },
    ],
    sentences: [
      'Le bus s’arrête ___ l’école.',
      'Il est assis ___ moi en classe.',
      'Le chien attend ___ la porte.',
    ],
  },
  donc: {
    text: 'donc',
    misspellings: { 1: ['donque', 'dok'], 2: ['donk', 'dontc'], 3: ['donq', 'dônc'] },
    gaps: [
      { before: 'don', missing: 'c', after: '', distractors: ['k', 'que', 'q'] },
      { before: 'd', missing: 'on', after: 'c', distractors: ['om', 'an', 'en'] },
    ],
    sentences: [
      'J’ai faim, ___ je mange une pomme.',
      'Il fait nuit, ___ on allume la lampe.',
      'Elle est fatiguée, elle va ___ se coucher.',
    ],
  },
  dont: {
    text: 'dont',
    misspellings: { 1: ['dhon', 'donte'], 2: ['dond', 'dom'], 3: ['donts', 'dônt'] },
    gaps: [
      { before: 'don', missing: 't', after: '', distractors: ['d', 's', 'x'] },
    ],
    sentences: [
      'Voici le livre ___ je t’ai parlé.',
      'C’est le jouet ___ je rêvais.',
      'Le chat ___ je m’occupe s’appelle Félix.',
    ],
  },
  durant: {
    text: 'durant',
    misspellings: { 1: ['durran', 'dhuran'], 2: ['durent', 'durand'], 3: ['durrant', 'dûrant'] },
    gaps: [
      { before: 'dur', missing: 'an', after: 't', distractors: ['en', 'em', 'am'] },
      { before: 'du', missing: 'r', after: 'ant', distractors: ['rr', 'rh', 'l'] },
    ],
    sentences: [
      'Il a plu ___ toute la nuit.',
      'Nous partons à la mer ___ les vacances.',
      'Le bébé a dormi ___ tout le voyage.',
    ],
  },
  encore: {
    text: 'encore',
    misspellings: { 1: ['ancor', 'encord'], 2: ['encor', 'ancore'], 3: ['encorre', 'emcore'] },
    gaps: [
      { before: '', missing: 'en', after: 'core', distractors: ['an', 'em', 'am'] },
      { before: 'en', missing: 'c', after: 'ore', distractors: ['k', 'qu', 'cc'] },
    ],
    sentences: [
      'Je veux ___ une crêpe !',
      'Tu es ___ en pyjama ?',
      'Raconte-moi ___ une histoire.',
    ],
  },
  enfin: {
    text: 'enfin',
    misspellings: { 1: ['anfain', 'enfein'], 2: ['enfain', 'anfin'], 3: ['enffin', 'emfin'] },
    gaps: [
      { before: '', missing: 'en', after: 'fin', distractors: ['an', 'em', 'am'] },
      { before: 'enf', missing: 'in', after: '', distractors: ['ain', 'ein', 'un'] },
    ],
    sentences: [
      'Les vacances sont ___ arrivées !',
      'Après une longue attente, le bus arrive ___.',
      'Ouf, j’ai ___ trouvé mes clés.',
    ],
  },
  ensuite: {
    text: 'ensuite',
    misspellings: { 1: ['ansuitte', 'ensuitt'], 2: ['ansuite', 'ensuitte'], 3: ['ensuit', 'emsuite'] },
    gaps: [
      { before: '', missing: 'en', after: 'suite', distractors: ['an', 'em', 'am'] },
      { before: 'ensui', missing: 'te', after: '', distractors: ['t', 'tte', 'tes'] },
    ],
    sentences: [
      'Je me lave les mains, ___ je mange.',
      'D’abord on lit, ___ on joue.',
      'Finis ta soupe, ___ tu auras un dessert.',
    ],
  },
  entre: {
    text: 'entre',
    misspellings: { 1: ['antr', 'entreu'], 2: ['antre', 'entr'], 3: ['entres', 'emtre'] },
    gaps: [
      { before: '', missing: 'en', after: 'tre', distractors: ['an', 'em', 'am'] },
      { before: 'entr', missing: 'e', after: '', distractors: ['es', 'é', 'è'] },
    ],
    sentences: [
      'Le chat passe ___ mes jambes.',
      'Je suis assise ___ papa et maman.',
      'Le parc est ___ l’école et la maison.',
    ],
  },
  envers: {
    text: 'envers',
    misspellings: { 1: ['anver', 'envair'], 2: ['enver', 'anvers'], 3: ['envert', 'emvers'] },
    gaps: [
      { before: '', missing: 'en', after: 'vers', distractors: ['an', 'em', 'am'] },
      { before: 'enver', missing: 's', after: '', distractors: ['t', 're', 'd'] },
    ],
    sentences: [
      'Il a mis son pull à l’___.',
      'Sois gentil ___ ta petite sœur.',
      'La maîtresse est patiente ___ ses élèves.',
    ],
  },
};
