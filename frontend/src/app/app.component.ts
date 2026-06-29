import { Component, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { environment } from '../environments/environment';
import { SwUpdate } from '@angular/service-worker';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'df-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  standalone: false
})
export class AppComponent implements OnInit {

  constructor(
    private translateService: TranslateService,
    private swUpdate: SwUpdate
  ) {
    this.initializeTranslation();
  }

  ngOnInit(): void {
    this.checkForUpdates();
  }

  private initializeTranslation(): void {
    this.translateService.addLangs(environment.supportedLanguages);
    this.translateService.setDefaultLang(environment.defaultLanguage);
    const browserLang = this.translateService.getBrowserLang();
    const supportedLang = environment.supportedLanguages.find(l => l.startsWith(browserLang || ''));
    this.translateService.use(supportedLang || environment.defaultLanguage);
  }

  private checkForUpdates(): void {
    if (this.swUpdate.isEnabled) {
      this.swUpdate.versionUpdates
        .pipe(filter(event => event.type === 'VERSION_READY'))
        .subscribe(() => {
          if (confirm('A new version is available. Update now?')) {
            window.location.reload();
          }
        });
    }
  }
}
