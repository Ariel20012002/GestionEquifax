import { Component , OnInit } from '@angular/core';
import {
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { catchError, map } from 'rxjs';
import { Alertas } from 'src/app/Control/Alerts';
import { Fechas } from 'src/app/Control/Fechas';
import { TipoDeTexto } from 'src/app/Control/TipoDeTexto';
import {
  ResultadoServicioI,
  ResultadoGestorI,
  ResultadoMenuI,
  ResultadoPermisosI,
} from 'src/app/Modelos/login.interface';
import { ApiService } from 'src/app/service/api.service';
import Swal from 'sweetalert2';
import { 
  PersonaI, 
  EstadoI, 
  CorreoI, 
  TelefonoI, 
  DireccionI,
  FiltroAsignacionesGestores, 
  Persona_Gestor_ServicioI,
  GestionarPropio,
  GestorI
} from 'src/app/Modelos/response.interface';
@Component({
  selector: 'app-gestiones',
  templateUrl: './gestiones.component.html',
  styleUrl: './gestiones.component.css'
})
export class GestionesComponent {

}
