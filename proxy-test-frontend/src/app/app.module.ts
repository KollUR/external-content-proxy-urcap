import { DoBootstrap, Injector, NgModule } from '@angular/core';
import { ProxyTestAppComponent } from './components/proxy-test-app/proxy-test-app.component';
import { ProxyTestBarComponent } from './components/proxy-test-bar/proxy-test-bar.component';
import { ProxyTestOsComponent } from './components/proxy-test-os/proxy-test-os.component';

import { UIAngularComponentsModule } from '@universal-robots/ui-angular-components';
import { BrowserModule } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { createCustomElement } from '@angular/elements';
import { HttpBackend, HttpClientModule } from '@angular/common/http';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import {MultiTranslateHttpLoader} from 'ngx-translate-multi-http-loader';
import { PATH } from '../generated/contribution-constants';
import {BrowserAnimationsModule} from "@angular/platform-browser/animations";

export const httpLoaderFactory = (http: HttpBackend) =>
    new MultiTranslateHttpLoader(http, [
      { prefix: PATH + '/assets/i18n/', suffix: '.json' },
      { prefix: './ui/assets/i18n/', suffix: '.json' },
    ]);

@NgModule({

  declarations: [
      ProxyTestAppComponent,
      ProxyTestBarComponent,
      ProxyTestOsComponent
],
    imports: [
      BrowserModule,
      CommonModule,
      BrowserAnimationsModule,
      UIAngularComponentsModule,
      HttpClientModule,
      TranslateModule.forRoot({
        loader: { provide: TranslateLoader, useFactory: httpLoaderFactory, deps: [HttpBackend] },
        useDefaultLang: false,
      })
    ],
    providers: [],
})

export class AppModule implements DoBootstrap {
  constructor(private injector: Injector) {
  }

  ngDoBootstrap() {
    const proxytestappComponent = createCustomElement(ProxyTestAppComponent, {injector: this.injector});
    customElements.define('sko-inc-proxy-test-proxy-test-app', proxytestappComponent);
    const proxytestbarComponent = createCustomElement(ProxyTestBarComponent, {injector: this.injector});
    customElements.define('sko-inc-proxy-test-proxy-test-bar', proxytestbarComponent);
    const proxytestosComponent = createCustomElement(ProxyTestOsComponent, {injector: this.injector});
    customElements.define('sko-inc-proxy-test-proxy-test-os', proxytestosComponent);
  }

  // This function is never called, because we don't want to actually use the workers, just tell webpack about them
  registerWorkersWithWebPack() {
    new Worker(new URL('./components/proxy-test-app/proxy-test-app.behavior.worker.ts'
        /* webpackChunkName: "proxy-test-app.worker" */, import.meta.url), {
      name: 'proxy-test-app',
      type: 'module'
    });new Worker(new URL('./components/proxy-test-bar/proxy-test-bar.behavior.worker.ts'
        /* webpackChunkName: "proxy-test-bar.worker" */, import.meta.url), {
      name: 'proxy-test-bar',
      type: 'module'
    });new Worker(new URL('./components/proxy-test-os/proxy-test-os.behavior.worker.ts'
        /* webpackChunkName: "proxy-test-os.worker" */, import.meta.url), {
      name: 'proxy-test-os',
      type: 'module'
    });
  }
}

