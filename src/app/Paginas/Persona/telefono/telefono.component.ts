import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { Alertas } from 'src/app/Control/Alerts';
import { Fechas } from 'src/app/Control/Fechas';
import { ApiService } from 'src/app/service/api.service';
import {
  ResultadoGestorI,
  ResultadoMenuI,
  ResultadoPermisosI,
} from 'src/app/Modelos/login.interface';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { catchError, map } from 'rxjs';
import {
  PersonaI,
  DireccionI,
  TelefonoI,
  Tipo_DireccionI,
  Tipo_TelefonoI,
} from 'src/app/Modelos/response.interface';
import { TipoDeTexto } from 'src/app/Control/TipoDeTexto';

@Component({
  selector: 'app-telefono',
  templateUrl: './telefono.component.html',
  styleUrl: './telefono.component.css'
})
export class TelefonoComponent {

}
