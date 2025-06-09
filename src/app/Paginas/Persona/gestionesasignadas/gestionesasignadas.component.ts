import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { catchError, map } from 'rxjs';
import { Alertas } from 'src/app/Control/Alerts';
import { Fechas } from 'src/app/Control/Fechas';


@Component({
  selector: 'app-gestionesasignadas',
  templateUrl: './gestionesasignadas.component.html',
  styleUrl: './gestionesasignadas.component.css'
})
export class GestionesasignadasComponent {

}
