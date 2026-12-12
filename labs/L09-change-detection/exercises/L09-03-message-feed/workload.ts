import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { createRng, hash32 } from '../../../../src/harness-node/lab.ts';
import { withApp } from '../../../../labs-angular/src/boot.ts';

interface Message {
  id: number;
  author: string;
  text: string;
  sentAt: number;
}

let next = createRng(42);
let nextId = 1;
function createMessage(): Message {
  const id = nextId++;
  return { id, author: `user${next(500)}`, text: `Message number ${next(1_000_000)}`, sentAt: 1_700_000_000 + id * 37 };
}

let renders = 0;

@Component({
  selector: 'app-message',
  template: `<li><b>{{ m.author }}</b> {{ time() }}: {{ m.text }}</li>`,
})
class MessageComponent {
  @Input({ required: true }) m!: Message;
  time(): string {
    renders++;
    return new Date(this.m.sentAt * 1000).toLocaleTimeString('nl-NL', { timeZone: 'UTC' });
  }
}

@Component({
  selector: 'app-feed',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [MessageComponent],
  template: `
    <ul>
      @for (m of messages; track $index) { <app-message [m]="m" /> }
    </ul>
  `,
})
class FeedComponent {
  messages: Message[] = [];
  /** New messages are shown first; the feed keeps the latest 200. */
  push(m: Message): void {
    this.messages = [m, ...this.messages].slice(0, 200);
  }
}

// A chat feed on a support screen: 200 messages are on screen, then 60 more arrive one at a time.
export async function workload(): Promise<number> {
  nextId = 1;
  next = createRng(42);
  renders = 0;
  return withApp(FeedComponent, 'app-feed', (app, doc) => {
    const feed = app.components[0]!.instance as FeedComponent;
    feed.messages = Array.from({ length: 200 }, createMessage).reverse();
    app.tick();
    for (let i = 0; i < 60; i++) {
      feed.push(createMessage());
      app.tick();
    }
    return hash32(doc.body.textContent ?? '') >>> 0;
  });
}

/** Exact counters for `maxMetrics`. */
export function counts(): Record<string, number> {
  return { renders };
}
