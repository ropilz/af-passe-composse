let isReady = false;
let isLoaded = false;

let questionSpan;
let goodSpan;
let badSpan;
let responseInput;
let validateBtn;
let showBtn;
let nextBtn;
let questionsView;
let tensesView;
let indexView;
let verbsView;
let verbsListData;

const auxiliars = {
    avoir: {
        'je': 'ai',
        'tu': 'as',
        'il': 'a',
        'elle': 'a',
        'nous': 'avons',
        'vous': 'avez',
        'ils': 'ont',
        'elles': 'ont'
    },
    etre: {
        'je': 'suis',
        'tu': 'es',
        'il': 'est',
        'elle': 'est',
        'nous': 'sommes',
        'vous': 'êtes',
        'ils': 'sont',
        'elles': 'sont'
    }
};

const reflexive = {
    'je': 'me',
    'tu': 'te',
    'il': 'se',
    'elle': 'se',
    'nous': 'nous',
    'vous': 'vous',
    'ils': 'se',
    'elles': 'se'
};
const shorts = {
    je: "j'",
    tu: "t'",
    me: "m'",
    te: "t'",
    se: "s'"
}

const pronouns = ['je', 'tu', 'il', 'elle', 'nous', 'vous', 'ils', 'elles'];
const shortable = ['je', 'ne', 'se', 'te', 'me'];
const vowels = ['a', 'e', 'i', 'o', 'u', 'à', 'é', 'ê'];
const femenin = ['elle', 'elles'];
const plural = ['nous', 'vous', 'ils', 'elles'];
const thirdPersonVerbs = ['pleuvoir'];

let verbFirst = [];
let rawVerbs;

async function prepare () {
    const response = await fetch('./questions.json');
    rawVerbs = await response.json();
    isLoaded = true;
}

function ready () {
    isReady = true;
    questionSpan = document.getElementById('verb');
    goodSpan = document.getElementById('good');
    badSpan = document.getElementById('bad');
    responseInput = document.getElementById('response');

    validateBtn = document.getElementById('validate');
    showBtn = document.getElementById('show');
    nextBtn = document.getElementById('next');

    tensesView = document.getElementById('tenses');
    questionsView = document.getElementById('questions');
    indexView = document.getElementById('index');
    verbsView = document.getElementById('verbList');
    verbsListData = document.getElementById('theVerbs');
}

const chances = [
    100, // etre
    100, // reflexive
    100, // avoir - irregular
    100, // avoir - 1st & 2nd
];

let verb;
let participle;
let helper;
let isReflexive;
let answerBuild;

// Irregular stems for Future Simple
const futureStems = {
    // avoir irregulars
    "avoir": "aur",
    "boire": "boir",
    "connaître": "connaîtr",
    "croire": "croir",
    "devoir": "devr",
    "lire": "lir",
    "obtenir": "obtiendr",
    "pleuvoir": "pleuvr",
    "pouvoir": "pourr",
    "recevoir": "recevr",
    "savoir": "saur",
    "vivre": "vivr",
    "voir": "verr",
    "vouloir": "voudr",
    "mettre": "mettr",
    "prendre": "prendr",
    "apprendre": "apprendr",
    "comprendre": "comprendr",
    "conduire": "conduir",
    "dire": "dir",
    "ecrir": "ecrir", // Should be écrir
    "découvrir": "découvrir", // Regular -ir like
    "être": "ser",
    "faire": "fer",
    "offrir": "offrir",
    "ouvrir": "ouvrir",

    // etre list
    "aller": "ir",
    "venir": "viendr",
    "parvenir": "parviendr",
    "devenir": "deviendr",
    "revenir": "reviendr",
    "entrer": "entrer",
    "rentrer": "rentrer",
    "sortir": "sortir",
    "resortir": "resortir",
    "arriver": "arriver",
    "partir": "partir",
    "monter": "monter",
    "remonter": "remonter",
    "decendre": "decendr", // descendr
    "redecendre": "redecendr", // redescendr
    "naître": "naîtr",
    "renaître": "renaîtr",
    "mourir": "mourr",
    "rester": "rester",
    "retourner": "retourner",
    "tomber": "tomber",
    "retomber": "retomber",
    "passer": "passer",

    // reflexive
    "laver": "laver",
    "lever": "lèver",
    "réveiller": "réveiller",
    "inscrire": "inscrir",
    "rappeler": "rappeller",
    "reposer": "reposer",
    "tromper": "tromper",
    "habiller": "habiller"
};

const futureEndings = {
    'je': 'ai',
    'tu': 'as',
    'il': 'a',
    'elle': 'a',
    'nous': 'ons',
    'vous': 'ez',
    'ils': 'ont',
    'elles': 'ont'
};

let currentTense = null;

function selectTense(tense) {
    currentTense = tense;
    tensesView.classList.add('hidden');
    questionsView.classList.remove('hidden');

    // Update title
    const title = document.getElementById('test-title');
    if (tense === 'passe-compose') {
        title.innerText = 'Test passé composé';
    } else {
        title.innerText = 'Test futur simple';
    }

    loadQuestion();
}

function getFutureStem(verb) {
    if (futureStems[verb]) {
        return futureStems[verb];
    }
    // Default rules
    if (verb.endsWith('re')) {
        return verb.slice(0, -1);
    }
    if (verb.endsWith('er') || verb.endsWith('ir')) {
        return verb;
    }
    return verb;
}

function loadQuestion () {
    const totalChance = chances.reduce((s, v) => s + v);
    let chance = Math.random() * totalChance;
    let noun = pronouns[Math.floor(pronouns.length * Math.random())];
    const isFem = femenin.includes(noun);
    const isPlural = plural.includes(noun);
    let negChance = Math.random();
    const negation = negChance < 0.2;
    isReflexive = false;

    responseInput.value = '';
    goodSpan.innerText = '';
    badSpan.innerText = '';
    validateBtn.disabled = false;
    showBtn.disabled = false;
    nextBtn.disabled = true;
    
    // Select verb
    if (chances[0] > chance) { // etre
        let verbList = rawVerbs.etre;
        let selected = verbList[Math.floor(verbList.length * Math.random())];
        verb = selected.verb;
        participle = selected.participle;
        if (isFem) { participle += 'e'; }
        if (isPlural) { participle += 's'; }
        helper = 'etre';
    } else if ((chances[0] + chances[1]) > chance) { // etre reflexive
        let verbList = rawVerbs.reflexive;
        let selected = verbList[Math.floor(verbList.length * Math.random())];
        verb = selected.verb;
        participle = selected.participle;
        if (isFem) { participle += 'e'; }
        if (isPlural) { participle += 's'; }
        isReflexive = true;
        helper = 'etre';
    } else if ((chances[0] + chances[1] + chances[2]) > chance) { // avoir irregular
        let verbList = rawVerbs.avoir.third;
        let selected = verbList[Math.floor(verbList.length * Math.random())];
        verb = selected.verb;
        participle = selected.participle;
        helper = 'avoir';
    } else {
        let firstChance = Math.random();
        const first = firstChance < 0.8;
        if (first) {
            let verbList = rawVerbs.avoir.first;
            verb = verbList[Math.floor(verbList.length * Math.random())];
            participle = verb.replace(/er$/, 'é');
            helper = 'avoir';
        } else {
            let verbList = rawVerbs.avoir.second;
            verb = verbList[Math.floor(verbList.length * Math.random())];
            participle = verb.replace(/ir$/, 'i');
            helper = 'avoir';
        }
    }
    if (thirdPersonVerbs.includes(verb)) {
        noun = 'il';
    }

    answerBuild = '';

    if (currentTense === 'futur-simple') {
        const stem = getFutureStem(verb);
        let ending = futureEndings[noun];

        // Handle reflexive
        if (isReflexive) {
            let reflet = reflexive[noun];
            let withVowel = vowels.includes(stem[0]);

            if (shortable.includes(reflet) && withVowel) {
                reflet = shorts[reflet];
                // remove space if shortened
                answerBuild = `${reflet}${stem}${ending}`;
            } else {
                answerBuild = `${reflet} ${stem}${ending}`;
            }
        } else {
             answerBuild = `${stem}${ending}`;
        }

        // Handle negation
        if (negation) {
             // Futur simple negation: ne [verbe] pas
             // e.g. je ne mangerai pas
             // e.g. je ne me laverai pas

             if (isReflexive) {
                 // ne me laverai pas
                 // n' - if next word starts with vowel
                 let reflet = reflexive[noun];
                 // If next is vowel? Reflective pronoun or verb stem?
                 // reflexive pronoun is before verb.
                 // reflexive pronoun: me, te, se, nous, vous, se.
                 // me, te, se end in e.
                 // if verb starts with vowel, they become m', t', s'.
                 // BUT 'ne' comes before reflexive pronoun.
                 // ne + me/te/se/nous/vous
                 // ne + me -> ne me.
                 // ne + m' -> ne m' ? No.
                 // ne + nous -> ne nous.

                 // if reflexive pronoun starts with vowel (none do except implied... no they start with consonant: m, t, s, n, v).
                 // Wait.
                 // me, te, se, nous, vous, se. All start with consonants.
                 // So 'ne' is always 'ne'.

                 // Wait. 'ne' before 'nous' -> 'ne nous'.
                 // 'ne' before 'm' -> 'ne me' or 'ne m''.

                 let part1 = ''; // reflexive part
                 let stemStartVowel = vowels.includes(stem[0]);
                 let refletFull = reflexive[noun];

                 if (stemStartVowel && shortable.includes(refletFull)) {
                     part1 = `${shorts[refletFull]}${stem}${ending}`; // m'aimerai
                 } else {
                     part1 = `${refletFull} ${stem}${ending}`; // me laverai
                 }

                 answerBuild = `ne ${part1} pas`;

             } else {
                 // ne + verb
                 let stemStartVowel = vowels.includes(stem[0]);
                 if (stemStartVowel) {
                     answerBuild = `n'${stem}${ending} pas`;
                 } else {
                     answerBuild = `ne ${stem}${ending} pas`;
                 }
             }
        } else {
            // Affirmative
            if (isReflexive) {
                 let reflet = reflexive[noun];
                 let stemStartVowel = vowels.includes(stem[0]);

                 if (stemStartVowel && shortable.includes(reflet)) {
                     answerBuild = `${shorts[reflet]}${stem}${ending}`;
                 } else {
                     answerBuild = `${reflet} ${stem}${ending}`;
                 }
            } else {
                answerBuild = `${stem}${ending}`;
            }
        }

        // Add subject
        if (isReflexive) {
            // Subject is separate
            // e.g. Je me lave.
            // Check if subject is elided.
            // Subject 'je' elides before vowel?
            // In futur simple, affirmative: Je me... Je ne...
            // "Je" elides to "J'" before vowel.
            // "me", "ne" start with consonant.

            // Only case: Je m'appelle (reflexive with vowel verb) -> Je m'appellerai.
            // Je starts with consonant.
            // Je never elides before me/ne/te/se/nous/vous/le/la/lui/les/leur/y/en.
            // Only before verb starting with vowel or h muet.

            // Wait, if not reflexive and not negation.
            // Je + aimerai -> J'aimerai.

            let nextWordStartsVowel = false;

            // If negation: "Je ne ..." -> "ne" starts with n. No elision.
            if (negation) {
                // noun is full
                answerBuild = `${noun} ${answerBuild}`;
            } else {
                if (isReflexive) {
                    // Je me... Je m'...
                    // me/m' starts with m.
                    // nous, vous, se/s', te/t'.
                    // All start with consonant.
                    answerBuild = `${noun} ${answerBuild}`;
                } else {
                     // Not reflexive, not negation.
                     // Je aimerai -> J'aimerai.
                     let stemStartVowel = vowels.includes(stem[0]);
                     if (stemStartVowel && shortable.includes(noun)) {
                         answerBuild = `${shorts[noun]}${answerBuild}`;
                     } else {
                         answerBuild = `${noun} ${answerBuild}`;
                     }
                }
            }
        } else {
            // Not reflexive
            if (negation) {
                // Je ne ...
                answerBuild = `${noun} ${answerBuild}`;
            } else {
                // Affirmative
                let stemStartVowel = vowels.includes(stem[0]);
                 if (stemStartVowel && shortable.includes(noun)) {
                     answerBuild = `${shorts[noun]}${answerBuild}`;
                 } else {
                     answerBuild = `${noun} ${answerBuild}`;
                 }
            }
        }

    } else {
        // Passé Composé logic
        let auxiliary = auxiliars[helper][noun];
        let withVowel = vowels.includes(auxiliary['0']);
        if (isReflexive) {
            let reflet = reflexive[noun];
            if (shortable.includes(reflet) && withVowel) {
                reflet = shorts[reflet];
                auxiliary = `${reflet}${auxiliary}`;
            } else {
                auxiliary = `${reflet} ${auxiliary}`;
            }
            withVowel = false;
        }


        if (negation) {
            if (withVowel) {
                answerBuild += `${noun} n'${auxiliary} pas`;
            } else {
                answerBuild += `${noun} ne ${auxiliary} pas`;
            }
        } else {
            if (withVowel && shortable.includes(noun)) {
                answerBuild += `${shorts[noun]}${auxiliary}`;
            } else {
                answerBuild += `${noun} ${auxiliary}`;
            }
        }
        answerBuild += ` ${participle}`;
    }
    
    questionSpan.innerText = `${noun} +${isReflexive ? ' se' : ''} ${verb} ${negation ? '(négatif)' : ''}`;
}

let revisado = false;

const goodResponses = [
    'ᕦ(ò_óˇ)ᕤ',
    '☜(⌒▽⌒)☞',
    '┌(ㆆ㉨ㆆ)ʃ',
    '♥‿♥',
    '♪♪ ヽ(ˇ∀ˇ )ゞ',
    '(•̀ᴗ•́)و ̑̑',
    '(◠﹏◠)',
    '~(^-^)~',
    '\\(ᵔᵕᵔ)/'
];

const badResponses = [
    '(╯°□°）╯︵ ┻━┻',
    'ಥ﹏ಥ',
    '¯\_(⊙︿⊙)_/¯',
    'ヽ༼ ಠ益ಠ ༽ﾉ',
    '｡ﾟ( ﾟஇ‸இﾟ)ﾟ｡',
    '눈_눈',
    '(๑•́ ₃ •̀๑)',
    '(҂◡_◡)',
    '( ಠ ʖ̯ ಠ)',
    '(⩾﹏⩽)'
];

let last = -1;

function next () {
    if (responseInput.value.trim() === answerBuild) {
        let newWord;
        do {
            newWord = Math.floor(goodResponses.length * Math.random());
        } while (newWord === last);
        last = newWord;
        goodSpan.innerText = `${goodResponses[newWord]}`;
        // badSpan.innerText = `★★★★★`
        badSpan.classList.add('good-one');
        validateBtn.disabled = true;
        showBtn.disabled = true;
        nextBtn.disabled = false;
    } else {
        let newWord;
        do {
            newWord = Math.floor(badResponses.length * Math.random());
        } while (newWord === last);
            last = newWord;
            goodSpan.innerText = `${badResponses[newWord]}`;
    }
}

function show () {
    let newWord;
    do {
        newWord = Math.floor(badResponses.length * Math.random());
    } while (newWord === last);
    last = newWord;
    goodSpan.innerText = `${badResponses[newWord]}`;
    badSpan.classList.remove('good-one');
    badSpan.innerText = answerBuild;
    validateBtn.disabled = true;
    showBtn.disabled = true;
    nextBtn.disabled = false;
}

function study () {
    questionsView.classList.add('hidden');
    indexView.classList.remove('hidden');
    verbsView.classList.add('hidden');
}

function showQuestion () {
    questionsView.classList.remove('hidden');
    indexView.classList.add('hidden');
    verbsView.classList.add('hidden');
}

function getEntryHTML (verb, participle) {
    return `<div class="verb-entry">
        <dt>${verb}</dt>
        <dd>${participle}</dd>
    </div>
    `;
}

function showEtre () {
    let html = '';
    for (const verb of rawVerbs.etre) {
        html += getEntryHTML(verb.verb, verb.participle);
    }
    verbsListData.innerHTML = html;

    questionsView.classList.add('hidden');
    indexView.classList.add('hidden');
    verbsView.classList.remove('hidden');
}

function showAvoirEr () {
    let html = '';
    for (const verb of rawVerbs.avoir.first) {
        html += getEntryHTML(verb, verb.replace(/er$/, 'é'));
    }
    verbsListData.innerHTML = html;

    questionsView.classList.add('hidden');
    indexView.classList.add('hidden');
    verbsView.classList.remove('hidden');
}

function showAvoirIr () {
    let html = '';
    for (const verb of rawVerbs.avoir.second) {
        html += getEntryHTML(verb, verb.replace(/er$/, 'é'));
    }
    verbsListData.innerHTML = html;

    questionsView.classList.add('hidden');
    indexView.classList.add('hidden');
    verbsView.classList.remove('hidden');
}

function showAvoirIrregular () {
    let html = '';
    for (const verb of rawVerbs.avoir.third) {
        html += getEntryHTML(verb.verb, verb.participle);
    }
    verbsListData.innerHTML = html;

    questionsView.classList.add('hidden');
    indexView.classList.add('hidden');
    verbsView.classList.remove('hidden');
}

function showAvoirReflexive () {
    let html = '';
    for (const verb of rawVerbs.reflexive) {
        html += getEntryHTML(`se ${verb.verb}`, verb.participle);
    }
    verbsListData.innerHTML = html;

    questionsView.classList.add('hidden');
    indexView.classList.add('hidden');
    verbsView.classList.remove('hidden');
}

prepare();