// Boots an Angular component under Node (platform-server supplies the DOM) and hands the caller the ApplicationRef, so an
// exercise can drive change detection itself: `appRef.tick()` is "one turn of the browser's event loop".
// The callback must finish before this returns: the application is destroyed afterwards.
import '@angular/compiler';
import 'zone.js';
import { DOCUMENT } from '@angular/common';
import { ApplicationRef, provideZoneChangeDetection, type EnvironmentProviders, type Provider, type Type } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';

export async function withApp<T>(root: Type<unknown>, selector: string, fn: (app: ApplicationRef, doc: Document) => T | Promise<T>, providers: (Provider | EnvironmentProviders)[] = []): Promise<T> {
  let result!: T;
  await renderApplication(async (context) => {
    const app = await bootstrapApplication(root, { providers: [provideZoneChangeDetection(), provideServerRendering(), ...providers] }, context);
    result = await fn(app.injector.get(ApplicationRef), app.injector.get(DOCUMENT));
    return app;
  }, { document: `<html><body><${selector}></${selector}></body></html>` });
  return result;
}
