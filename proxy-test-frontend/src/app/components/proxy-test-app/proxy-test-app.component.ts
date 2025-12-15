import { TranslateService } from '@ngx-translate/core';
import { first } from 'rxjs/operators';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ApplicationPresenterAPI, ApplicationPresenter, RobotSettings } from '@universal-robots/contribution-api';
import { ProxyTestAppNode } from './proxy-test-app.node';
import { VENDOR_ID, URCAP_ID } from '../../../generated/contribution-constants';

@Component({
    templateUrl: './proxy-test-app.component.html',
    styleUrls: ['./proxy-test-app.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})
export class ProxyTestAppComponent implements ApplicationPresenter, OnChanges {
    // applicationAPI is optional
    @Input() applicationAPI: ApplicationPresenterAPI;
    // robotSettings is optional
    @Input() robotSettings: RobotSettings;
    // applicationNode is required
    @Input() applicationNode: ProxyTestAppNode;

    
    // Backend URL constructed from URCap ingress path
    backendUrl = '';
    
    // Cached iframe URL - prevents flickering from repeated SafeResourceUrl creation
    cachedIframeUrl: SafeResourceUrl | null = null;

    constructor(
        protected readonly translateService: TranslateService,
        protected readonly cd: ChangeDetectorRef,
        private readonly sanitizer: DomSanitizer
    ) {
    }

    ngOnInit(): void {
        this.buildIframeUrl();
    }


    ngOnChanges(changes: SimpleChanges): void {
        if (changes?.robotSettings) {
            if (!changes?.robotSettings?.currentValue) {
                return;
            }

            if (changes?.robotSettings?.isFirstChange()) {
                if (changes?.robotSettings?.currentValue) {
                    this.translateService.use(changes?.robotSettings?.currentValue?.language);
                }
                this.translateService.setDefaultLang('en');
            }

            this.translateService
                .use(changes?.robotSettings?.currentValue?.language)
                .pipe(first())
                .subscribe(() => {
                    this.cd.detectChanges();
                });

            // Build the backend URL using the URCap ingress pattern:
            // <vendorID>/<urcapID>/<containerID>/<ingressID>
            this.backendUrl = this.applicationAPI.getContainerContributionURL(
                VENDOR_ID,
                URCAP_ID,
                'proxy-test-backend',
                'proxy-api'
            );
            
            // Create and cache the iframe URL once to prevent flickering
            this.buildIframeUrl();
        }
    }

    /**
     * Builds and caches the iframe URL.
     * Called once on init and when refresh is requested.
     */
    private buildIframeUrl(): void {
        if (!this.backendUrl) {
            return;
        }
        const fullUrl = `${location.protocol}//${this.backendUrl}/proxy/`;
        this.cachedIframeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(fullUrl);
    }

    /**
     * Returns the cached safe URL for the proxied external webserver.
     * Returns the same cached object to prevent Angular from re-rendering the iframe.
     * 
     * URL FORMAT: <protocol>//<vendorID>/<urcapID>/<containerID>/<ingressID>/<proxyUrl>
     * Example: http://192.168.1.2/sko-inc/proxy-test/proxy-test-backend/proxy-api/proxy/
     */
    getProxiedUrl(): SafeResourceUrl | null {
        return this.cachedIframeUrl;
    }

    /**
     * Refreshes the iframe content by rebuilding the URL with a cache-busting parameter.
     * Call this when you want to force a reload of the external content.
     */
    refreshIframe(): void {
        if (!this.backendUrl) {
            return;
        }
        // Add timestamp to bust browser cache
        const fullUrl = `${location.protocol}//${this.backendUrl}/proxy/?_t=${Date.now()}`;
        this.cachedIframeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(fullUrl);
        this.cd.detectChanges();
    }



    // call saveNode to save node parameters
    saveNode() {
        this.cd.detectChanges();
        this.applicationAPI.applicationNodeService.updateNode(this.applicationNode);
    }
}
