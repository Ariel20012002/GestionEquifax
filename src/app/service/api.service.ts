import { Injectable } from '@angular/core';
import {
  HttpClient,
  HttpEvent,
  HttpHandler,
  HttpHeaders,
  HttpParams,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { Encriptacion } from '../Control/EncryptDescrypt';
import { Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { Observable, catchError, map, throwError } from 'rxjs';

import { EditUsuarioI, LoginI } from '../Modelos/login.interface';
import Swal from 'sweetalert2';
import { Alertas } from '../Control/Alerts';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
constructor(
    private http: HttpClient,
    private cookieService: CookieService,
    private alerta: Alertas,
    private router: Router // private alerta: Alertas // private tokenInterceptor: AuthInterceptorService
  ) {}
  objeto = new Encriptacion();

  url: string = 'https://localhost/api/';

  /********************** INICIAR Y CERRAR SESIÓN *************************** */
}