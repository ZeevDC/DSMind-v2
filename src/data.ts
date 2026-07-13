import { CaseData } from "./types";

export const LOCAL_QUESTION_BANK: CaseData[] = [
  {
    category: "Anxiety Disorders",
    vignette: "A 24-year-old graduate student reports persistent worry about performance, sleep disturbance, and muscle tension that has lasted for months. The symptoms are causing marked impairment in school and relationships.",
    options: [
      "Panic disorder",
      "Generalized anxiety disorder",
      "Adjustment disorder",
      "Social anxiety disorder"
    ],
    correctIndex: 1,
    explanation: "Generalized anxiety disorder is characterized by excessive worry and associated physical symptoms for more than six months, with impairment in daily functioning."
  },
  {
    category: "Depressive Disorders",
    vignette: "A 42-year-old worker describes anhedonia, low energy, and poor concentration for two weeks after a major work setback. The symptoms are severe enough to disrupt daily function but are not yet persistent for the full two-month threshold.",
    options: [
      "Major depressive disorder",
      "Persistent depressive disorder",
      "Bipolar II disorder",
      "Adjustment disorder with depressed mood"
    ],
    correctIndex: 3,
    explanation: "Adjustment disorder with depressed mood is a stress-related reaction that occurs within three months of a stressor and is less persistent than major depressive disorder."
  },
  {
    category: "Bipolar and Related Disorders",
    vignette: "A 19-year-old college student has had episodes of unusually elevated mood, reduced need for sleep, and excessive goal-directed activity lasting several days, followed by depressive symptoms that cause impairment.",
    options: [
      "Cyclothymic disorder",
      "Bipolar I disorder",
      "Bipolar II disorder",
      "Major depressive disorder"
    ],
    correctIndex: 1,
    explanation: "Bipolar I disorder requires at least one manic episode, which is marked by abnormally elevated or irritable mood and increased activity or energy."
  },
  {
    category: "Schizophrenia Spectrum and Other Psychotic Disorders",
    vignette: "A 23-year-old man reports hearing voices commenting on his behavior and has become socially withdrawn with declining functioning over the last year.",
    options: [
      "Schizophrenia",
      "Schizotypal personality disorder",
      "Delusional disorder",
      "Substance-induced psychosis"
    ],
    correctIndex: 0,
    explanation: "Schizophrenia involves at least two core symptoms such as hallucinations, delusions, disorganized speech, or negative symptoms, lasting at least six months."
  },
  {
    category: "Obsessive-Compulsive and Related Disorders",
    vignette: "A 31-year-old patient spends hours each day checking locks and washing hands, recognizing that the behaviors are excessive and distressing but feeling unable to stop.",
    options: [
      "Obsessive-compulsive disorder",
      "Generalized anxiety disorder",
      "Body dysmorphic disorder",
      "Autism spectrum disorder"
    ],
    correctIndex: 0,
    explanation: "Obsessive-compulsive disorder is characterized by intrusive obsessions and compulsions that are time-consuming and impairing."
  },
  {
    category: "Trauma- and Stressor-Related Disorders",
    vignette: "A 37-year-old veteran has recurrent intrusive memories of combat, avoidance of reminders, and hyperarousal after surviving a traumatic event for more than a month.",
    options: [
      "Acute stress disorder",
      "Adjustment disorder",
      "Posttraumatic stress disorder",
      "Panic disorder"
    ],
    correctIndex: 2,
    explanation: "Posttraumatic stress disorder is diagnosed when trauma-related symptoms persist beyond one month and cause significant impairment."
  },
  {
    category: "Neurodevelopmental Disorders",
    vignette: "A 7-year-old child has persistent difficulties with attention, impulsivity, and organization that began before age 12 and are present in multiple settings.",
    options: [
      "Attention-deficit/hyperactivity disorder",
      "Autism spectrum disorder",
      "Intellectual disability",
      "Specific learning disorder"
    ],
    correctIndex: 0,
    explanation: "ADHD is a neurodevelopmental disorder involving inattention and/or hyperactivity-impulsivity that begins in childhood and affects functioning."
  },
  {
    category: "Personality Disorders",
    vignette: "A 35-year-old patient has longstanding patterns of unstable relationships, impulsivity, and intense emotional shifts, with significant distress and interpersonal dysfunction.",
    options: [
      "Borderline personality disorder",
      "Avoidant personality disorder",
      "Obsessive-compulsive personality disorder",
      "Narcissistic personality disorder"
    ],
    correctIndex: 0,
    explanation: "Borderline personality disorder is associated with marked instability in relationships, self-image, and affect, along with impulsivity."
  }
];

export const STUDY_FOCUS_CATEGORIES = [
  { value: "any random DSM-5 disorder chapter", label: "Comprehensive (All DSM-5)" },
  { value: "Neurodevelopmental Disorders", label: "Neurodevelopmental" },
  { value: "Schizophrenia Spectrum and Other Psychotic Disorders", label: "Schizophrenia Spectrum" },
  { value: "Bipolar and Related Disorders", label: "Bipolar Spectrum" },
  { value: "Depressive Disorders", label: "Depressive Disorders" },
  { value: "Anxiety Disorders", label: "Anxiety Disorders" },
  { value: "Obsessive-Compulsive and Related Disorders", label: "Obsessive-Compulsive (OCD)" },
  { value: "Trauma- and Stressor-Related Disorders", label: "Trauma & Stressor" },
  { value: "Feeding and Eating Disorders", label: "Feeding & Eating" },
  { value: "Personality Disorders", label: "Personality Disorders" }
];
