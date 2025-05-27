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
import { 
  AsignacionFiltroI,
  CantonI,
  CalificacionI,
  CorreoI,
  DireccionI,
  GestionLlamadasI,
  GestorI,
  GestionarPropio,
  EntidadEncriptado,
  EstadoI,
  EstadoSeguimientoI,
  ExpCalificacionI,
  MenuI, 
  PaisI,
  ParroquiaI,
  PersonaI,
  Persona_Gestor_ServicioI,
  ProvinciaI,
  RolI,
  ServicioI,
  ResponseI,
  Tipo_CorreoI,
  Tipo_DireccionI,
  Tipo_LeadI,
  Tipo_ServicioI,
  Tipo_TelefonoI,
  TelefonoI,
  UploadFileI,
  UsuariosI 
} from '../Modelos/response.interface';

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
  PostIniciarSesion(loginData: LoginI): Observable<ResponseI> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(loginData),
    };
    let direccion = this.url + 'Login';
    return this.http.post<any>(direccion, Encryptado).pipe(
      map((data) => {
        return JSON.parse(this.objeto.decrypt(data['valor']));
      }),
      catchError((error) => {
        if ([undefined].indexOf(error.status) !== -1) {
          this.alerta.ErrorAlRecuperarElementosError(
            'Encriptar-ES8',
            'Error al desencriptar los datos'
          );
        }

        throw error;
      })
    );
  }

  GetCerrarSesion(): Observable<ResponseI> {
    let direccion = this.url + 'Login/CerrarSesion';
    return this.http.get<any>(direccion).pipe(
      map((data) => {
        return JSON.parse(this.objeto.decrypt(data['valor']));
      }),
      catchError((error) => {
        if ([undefined].indexOf(error.status) !== -1) {
          this.alerta.ErrorAlRecuperarElementosError(
            'Encriptar-ES8',
            'Error al desencriptar los datos'
          );
        }

        throw error;
      })
    );
  }

  SesionEnOtroDispocitivo() {
    Swal.fire({
      // position: 'top-end',
      icon: 'warning',
      title: 'El usuario inicio sesión en otro Dispositivo',
      showConfirmButton: false,
      timer: 2000,
    });
    localStorage.removeItem('usuario');
    this.cookieService.delete('token_cs');
    this.cookieService.delete('usuarioId');
    this.cookieService.delete('servicio_desc');
    this.cookieService.delete('serv_id');
    this.cookieService.delete('token');
    this.cookieService.delete('usuario_sd');
    this.cookieService.delete('img');
    this.router.navigate(['login']);
  }

  GetRestablecerUsuario(usuario: string): Observable<ResponseI> {
    let direccion = this.url + 'Login/Restablecer' + usuario;
    return this.http.get<any>(direccion).pipe(
      map((data) => {
        return JSON.parse(this.objeto.decrypt(data['valor']));
      }),
      catchError((error) => {
        if ([undefined].indexOf(error.status) !== -1) {
          this.alerta.ErrorAlRecuperarElementosError(
            'Encriptar-ES8',
            'Error al desencriptar los datos'
          );
        }

        throw error;
      })
    );
  }

  //********************* TOKEN *********************** */
  GetTokenExiste(): Observable<ResponseI> {
    let direccion = this.url + 'Tokens';
    return this.http.get<any>(direccion).pipe(
      map((data) => {
        return JSON.parse(this.objeto.decrypt(data['valor']));
      }),
      catchError((error) => {
        if ([undefined].indexOf(error.status) !== -1) {
          this.alerta.ErrorAlRecuperarElementosError(
            'Encriptar-ES8',
            'Error al desencriptar los datos'
          );
        }

        throw error;
      })
    );
  }

  //********************* SERVICIO *********************** */
  GetServicioFracionado(codigo: number, rango: number): Observable<ResponseI> {
    let direccion = this.url + 'Servicio/Todos' + codigo + ',' + rango;
    return this.http.get<any>(direccion).pipe(
      map((data) => {
        return JSON.parse(this.objeto.decrypt(data['valor']));
      }),
      catchError((error) => {
        if ([undefined].indexOf(error.status) !== -1) {
          this.alerta.ErrorAlRecuperarElementosError(
            'Encriptar-ES8',
            'Error al desencriptar los datos'
          );
        }

        throw error;
      })
    );
  }
}