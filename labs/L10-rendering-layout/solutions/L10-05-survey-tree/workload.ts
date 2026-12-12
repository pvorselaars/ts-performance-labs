// boot.ts must come first: it loads the JIT compiler, which @angular/common and @angular/forms need when imported.
import { withApp } from '../../../../labs-angular/src/boot.ts';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ValidationErrors } from '@angular/forms';
import { createRng, hash32 } from '../../../../src/harness-node/lab.ts';

const Sections = 40;
const QuestionsPerSection = 10;

let validatorCalls = 0;
let summaryUpdates = 0;

/** A section is complete when at least one of its questions is answered. */
function sectionRule(group: AbstractControl): ValidationErrors | null {
  validatorCalls++;
  return Object.values((group as FormGroup).controls).some((c) => c.value !== '') ? null : { empty: true };
}

/** The survey is valid when at least one section is valid. */
function surveyRule(group: AbstractControl): ValidationErrors | null {
  validatorCalls++;
  return Object.values((group as FormGroup).controls).some((s) => s.valid) ? null : { nothingAnswered: true };
}

/** The questionnaire definition, as the server would send it. */
const schema = Array.from({ length: Sections }, (_, s) => ({
  id: `s${s}`,
  questions: Array.from({ length: QuestionsPerSection }, (_, q) => `q${s}_${q}`),
}));

@Component({
  selector: 'app-survey',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<p class="summary">{{ answered }} answered, {{ form.valid ? 'can submit' : 'cannot submit yet' }}</p>`,
})
class Survey {
  answered = 0;
  readonly form = new FormGroup({}, { validators: [surveyRule] });

  constructor() {
    // The progress summary is kept up to date from the form's value.
    this.form.valueChanges.subscribe((value) => {
      summaryUpdates++;
      this.answered = Object.values(value as Record<string, Record<string, string>>).reduce(
        (n, s) => n + Object.values(s).filter((v) => v !== '').length,
        0,
      );
    });
    this.build();
  }

  /** Builds the form tree from the schema: each section is complete before it joins the form. */
  private build(): void {
    for (const s of schema) {
      this.form.addControl(
        s.id,
        new FormGroup(Object.fromEntries(s.questions.map((q) => [q, new FormControl('')])), {
          validators: [sectionRule],
        }),
        { emitEvent: false },
      );
    }
    this.form.updateValueAndValidity({ emitEvent: false });
  }
}

// A respondent opens the survey (the form is built) and then answers 100 questions.
export async function workload(): Promise<number> {
  validatorCalls = 0;
  summaryUpdates = 0;
  const next = createRng(42);
  return withApp(Survey, 'app-survey', (app, doc) => {
    const page = app.components[0]!.instance as Survey;
    app.tick();
    let checksum = hash32(doc.body.textContent ?? '');
    for (let i = 0; i < 100; i++) {
      const s = schema[next(Sections)]!;
      page.form
        .get(s.id)!
        .get(s.questions[next(QuestionsPerSection)]!)!
        .setValue(`answer ${next(1000)}`);
      app.tick();
      checksum = (checksum * 31 + hash32(doc.body.textContent ?? '')) % 1_000_000_007;
    }
    return checksum;
  });
}

/** Exact counters for `maxMetrics`. */
export function counts(): Record<string, number> {
  return { validatorCalls, summaryUpdates };
}
