import { Component, Injectable, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { CookieService } from 'ngx-cookie-service';
import { catchError, map } from 'rxjs';
import { Alertas } from 'src/app/Control/Alerts';
import { Fechas } from 'src/app/Control/Fechas';
import {
  ResultadoGestorI,
  ResultadoMenuI,
  ResultadoPermisosI,
} from 'src/app/Modelos/login.interface';
import { ProvinciaI, CantonI } from 'src/app/Modelos/response.interface';
import { ApiService } from 'src/app/service/api.service';

@Injectable({
  providedIn: 'root',
})
@Component({
  selector: 'app-cantones',
  templateUrl: './cantones.component.html',
  styleUrl: './cantones.component.css'
})
export class CantonesComponent implements OnInit {

  ngOnInit(): void {
    throw new Error('Method not implemented.');
  }

  
}
