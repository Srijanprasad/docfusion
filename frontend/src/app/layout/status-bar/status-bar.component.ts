import { Component } from '@angular/core';

@Component({
  selector: 'df-status-bar',
  standalone: false,
  templateUrl: './status-bar.component.html',
  styleUrls: ['./status-bar.component.scss']
})
export class StatusBarComponent {
  currentTime = new Date().toLocaleTimeString();

  constructor() {
    setInterval(() => {
      this.currentTime = new Date().toLocaleTimeString();
    }, 60000);
  }
}
