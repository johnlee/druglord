const national = "https://nida.nih.gov/sites/default/files/commonly_abused_drugs.pdf#page=";
const medicine = "https://medlineplus.gov/druginfo/meds/";
export const sources = {
  cocaine: [
    "Surgeon General · Cocaine",
    "https://www.ncbi.nlm.nih.gov/sites/books/NBK424847/table/appd.t2/?report=objectonly",
  ],
  meth: ["NIH · Methamphetamine", medicine + "a615002.html"],
  amp: ["NIH · Amphetamine", medicine + "a616004.html"],
  who: ["WHO · Opioid overdose", "https://www.who.int/en/news-room/fact-sheets/detail/opioid-overdose"],
  nit: [
    "UNODC · Nitazenes",
    "https://www.unodc.org/LSS/SubstanceGroup/Details/6aefe0ca-aafd-452c-a534-c16aa3a2e507",
  ],
  mda: ["Acute effects of MDA · Clinical trial", "https://pmc.ncbi.nlm.nih.gov/articles/PMC12708835/"],
  ket: ["NIH · Ketamine", medicine + "a626003.html"],
  ketReview: [
    "UK ACMD · Ketamine harms",
    "https://www.gov.uk/government/publications/ketamine-an-updated-review-of-use-and-harms/ketamine-an-updated-review-of-use-and-harms-accessible",
  ],
  pcp: ["NIH · PCP", "https://medlineplus.gov/ency/patientinstructions/000797.htm"],
  xanax: [
    "FDA · Xanax warning",
    "https://www.accessdata.fda.gov/drugsatfda_docs/label/2023/018276s059lbl.pdf#page=14",
  ],
  alp: ["NIH · Alprazolam", medicine + "a684001.html"],
  oxybate: ["NIH · Sodium oxybate", medicine + "a605032.html"],
  barb: ["NIH · Phenobarbital", medicine + "a682007.html"],
  can: [
    "CDC · Cannabis use disorder",
    "https://www.cdc.gov/cannabis/health-effects/cannabis-use-disorder.html",
  ],
  cbd: [
    "FDA · Cannabis medicines",
    "https://www.fda.gov/news-events/public-health-focus/fda-regulation-cannabis-and-cannabis-derived-products-including-cannabidiol-cbd",
  ],
  cath: ["Clinical review · Cathinones", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7080616/"],
  xyl: [
    "CDC · Xylazine",
    "https://www.cdc.gov/overdose-prevention/about/what-you-should-know-about-xylazine.html",
  ],
  mix: ["CDC · Drug interactions", "https://www.cdc.gov/stop-overdose/caring/polysubstance-use.html"],
  emergency: ["CDC · Overdose response", "https://www.cdc.gov/stop-overdose/response/"],
  warning: [
    "CDC · Stimulant emergencies",
    "https://www.cdc.gov/overdose-prevention/media/pdfs/2024/03/cdc-stimulant-guide.pdf#page=7",
  ],
  family: ["Family research · Barriers to care", "https://pmc.ncbi.nlm.nih.gov/articles/PMC12266456/"],
  guide: [
    "SAMHSA · Family guide",
    "https://www.samhsa.gov/resource/recovery/navigating-mental-health-substance-use-care-introductory-guide-families",
  ],
  care: ["SAMHSA · Find treatment in the US", "https://www.samhsa.gov/find-help"],
};
type Source = keyof typeof sources | number;
export const reference = (id: Source) =>
  typeof id === "number" ? ["NIH / NIDA · p. " + id, national + id] : sources[id];

const opioids =
  "Dependence can develop. Withdrawal may bring aches, intestinal distress and sleeplessness.";
const cannabis = "Cannabis use disorder can develop. Irritability and poor sleep can follow stopping.";
const stimulants = "Misuse carries addiction risk. Fatigue and low mood can follow stopping.";
const uncertain = "The cited review does not establish a typical withdrawal pattern.";
const records: [string, string, string, string, string, Source[]][] = [
  [
    "Cocaine",
    "Stimulant",
    "Cocaine can disrupt heart rhythm and trigger a stroke.",
    "Repeated exposure can lead to severe depression and weight loss. A medical formulation is sometimes used for local anesthesia.",
    "Addiction risk is high. Withdrawal can include exhaustion and vivid nightmares.",
    ["cocaine"],
  ],
  [
    "Crack cocaine",
    "Stimulant",
    "Crack is a form of cocaine that can cause panic, seizures or a heart attack.",
    "Repeated exposure may lead to poor nutrition and severe depression.",
    "Addiction risk is high. Low mood and difficulty sleeping may follow stopping.",
    ["cocaine"],
  ],
  [
    "Methamphetamine",
    "Stimulant",
    "Methamphetamine can cause an irregular heartbeat and overheating.",
    "Paranoia and severe dental problems can develop. Some formulations are prescribed for ADHD.",
    stimulants,
    [17, "meth"],
  ],
  [
    "Amphetamine",
    "Stimulant",
    "Amphetamine misuse can cause dangerous overheating and seizures.",
    "Misuse may lead to heart problems or psychosis. Doctors prescribe amphetamine for ADHD.",
    stimulants,
    [23, "amp"],
  ],
  [
    "Heroin",
    "Opioid",
    "Heroin can slow breathing until it stops.",
    "Long-term harms include constipation and kidney disease. Treatment for opioid dependence can reduce overdose risk.",
    opioids,
    [8, "who"],
  ],
  [
    "Fentanyl",
    "Opioid",
    "A fentanyl overdose can cause unconsciousness and breathing failure.",
    "Clinicians use fentanyl for pain. Repeated exposure can increase tolerance and lead to opioid dependence.",
    opioids,
    [22, "who"],
  ],
  [
    "Oxycodone",
    "Opioid",
    "Oxycodone can cause drowsiness and dangerously slow breathing.",
    "This prescription pain medicine can cause constipation. Misuse raises the risk of addiction and overdose.",
    opioids,
    [22, "who"],
  ],
  [
    "Nitazenes",
    "Synthetic opioids",
    "Nitazenes belong to a family of potent synthetic opioids. Opioid overdose can stop breathing.",
    "Repeated opioid exposure may lead to tolerance. Evidence on individual nitazenes varies.",
    "Opioid dependence can involve withdrawal. Symptoms for individual compounds may differ.",
    ["nit", "who"],
  ],
  [
    "LSD",
    "Psychedelic",
    "LSD can rapidly change mood and distort a person’s sense of reality.",
    "Disturbing visual changes may persist or return after the immediate effects fade.",
    uncertain,
    [13],
  ],
  [
    "Psilocybin",
    "Psychedelic",
    "Psilocybin can cause panic and make it difficult to distinguish imagined events from reality.",
    "Memory difficulties and flashbacks have been reported.",
    uncertain,
    [24],
  ],
  [
    "DMT",
    "Psychedelic",
    "DMT can distort time perception and cause agitation or seizures.",
    "NIDA’s review reports uncertainty about long-term effects and addiction potential.",
    uncertain,
    [6],
  ],
  [
    "MDMA",
    "Empathogen",
    "MDMA can cause fatal overheating and kidney failure.",
    "Memory and sleep can suffer over time. Alcohol may increase exposure to MDMA.",
    "Fatigue, depressed mood and poor concentration can follow stopping.",
    [15],
  ],
  [
    "MDA",
    "Empathogen",
    "In a controlled study, MDA raised participants’ heart rate, body temperature and blood pressure.",
    "The trial measured acute effects. It cannot determine long-term safety.",
    "The trial does not establish dependence risk or withdrawal symptoms.",
    ["mda"],
  ],
  [
    "Ketamine",
    "Dissociative",
    "Ketamine can impair awareness and dangerously slow breathing.",
    "Doctors use ketamine for anesthesia. Repeated misuse can injure the bladder and kidneys.",
    "Dependence can develop with prolonged use. Seek clinical support for withdrawal.",
    [10, "ket", "ketReview"],
  ],
  [
    "PCP",
    "Dissociative",
    "PCP can cause paranoia, seizures or coma.",
    "Problems with memory and speech can persist.",
    "Dependence is possible. Headaches and depression may occur in withdrawal.",
    [20, "pcp"],
  ],
  [
    "Alprazolam (Xanax)",
    "Sedative · Benzodiazepine",
    "Alprazolam can impair memory. Combining it with opioids can cause fatal breathing problems.",
    "Prescribed for anxiety and panic disorders, alprazolam can cause physical dependence even during treatment.",
    "Abruptly stopping can cause life-threatening seizures. Discuss changes with a prescriber.",
    [4, "xanax", "alp"],
  ],
  [
    "GHB",
    "Depressant",
    "GHB can slow breathing and cause coma. Alcohol increases the danger.",
    "A prescription form called sodium oxybate treats symptoms of narcolepsy.",
    "Withdrawal can include shaking, sleeplessness and frightening changes in thinking.",
    [7, "oxybate"],
  ],
  [
    "Barbiturates",
    "Sedatives",
    "Barbiturates can slow breathing. Alcohol can make this effect fatal.",
    "Phenobarbital treats seizures. Physical dependence can develop with continued use.",
    "Sudden withdrawal can trigger seizures. Seek medical guidance before changing treatment.",
    [4, "barb"],
  ],
  [
    "Cannabis",
    "Cannabinoid",
    "Cannabis can slow reactions and disrupt short-term memory.",
    "Regular use may affect mental health. A specific purified CBD medicine treats certain seizure disorders.",
    cannabis,
    [14, "can", "cbd"],
  ],
  [
    "Hashish",
    "Cannabinoid",
    "Hashish is cannabis resin. It can impair coordination and increase anxiety.",
    "Cannabis use can affect mental health. Alcohol can further delay reactions.",
    cannabis,
    [14, "can"],
  ],
  [
    "Synthetic cannabinoids",
    "Cannabinoids",
    "Synthetic cannabinoids can cause agitation, hallucinations and vomiting.",
    "NIDA’s review notes emergency department visits and uncertainty about lasting effects.",
    "Headaches, anxiety or low mood may follow stopping.",
    [28],
  ],
  [
    "Synthetic cathinones",
    "Stimulants",
    "Synthetic cathinones can trigger panic, hallucinations and a racing heart.",
    "These substances vary. Dependence and tolerance have been reported for some compounds.",
    "Withdrawal may involve anxiety, exhaustion and trouble sleeping.",
    [29, "cath"],
  ],
  [
    "Xylazine",
    "Non-opioid sedative",
    "Xylazine can slow breathing. Naloxone can reverse an opioid component of an overdose but cannot reverse xylazine.",
    "This veterinary sedative has been linked to serious wounds that can become infected. It lacks approval for human use in the US.",
    "Severe withdrawal has been reported. Seek medical support.",
    ["xyl"],
  ],
];
export const entries = records.map(([name, group, summary, context, withdrawal, refs], index) => ({
  index,
  name,
  group,
  summary,
  context,
  withdrawal,
  refs,
}));
export const names = entries.map((item) => item.name);
export function fact(index: number) {
  return entries[Math.abs(Math.trunc(index)) % entries.length].summary;
}
