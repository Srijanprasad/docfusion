import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { SignatureManagerComponent, SignaturePadDialogComponent } from './pages/signature-manager.component';
import { SignaturePadComponent } from './components/signature-pad/signature-pad.component';

const routes: Routes = [{ path: '', component: SignatureManagerComponent }];

@NgModule({
  declarations: [SignatureManagerComponent, SignaturePadDialogComponent, SignaturePadComponent],
  imports: [CommonModule, RouterModule.forChild(routes), SharedModule]
})
export class SignatureModule {}
