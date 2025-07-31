import { Component, OnInit } from '@angular/core';
import {
  FormControl,
  FormGroup,
  Validators,
  FormArray
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, forkJoin, map, of } from 'rxjs';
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
import {
  PersonaI,
  EstadoI,
  CorreoI,
  TelefonoI,
  DireccionI,
  Persona_Gestor_ServicioI,
  GestionarPropio,
  GestorI,
  Tipo_CorreoI,
  Tipo_DireccionI,
  Tipo_TelefonoI,
  FiltroAsignacionesGestoresGestion,
  FiltroGestion,
  CalificacionI,
  ServicioI, DataRoot,
  CalificadorI,
  ScoreI,
  Producto_ServicioI,
  Plan_ServicioI
} from 'src/app/Modelos/response.interface';

@Component({
  selector: 'app-contratosporgenerar',
  templateUrl: './contratosporgenerar.component.html',
  styleUrl: './contratosporgenerar.component.css'
})
export class ContratosporgenerarComponent implements OnInit {

  constructor(
    private api: ApiService,
    private alerta: Alertas,
    public fechas: Fechas,
    private route: ActivatedRoute,
    public validar: TipoDeTexto,
    private router: Router
  ) { }

  ngOnInit(): void {
    throw new Error('Method not implemented.');
  }

  

}
