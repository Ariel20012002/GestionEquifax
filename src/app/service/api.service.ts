import { Injectable } from '@angular/core';
import {
  HttpClient,
  HttpParams,
} from '@angular/common/http';
import { Encriptacion } from '../Control/EncryptDescrypt';
import { Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { Observable, catchError, map } from 'rxjs';

import { EditUsuarioI, LoginI } from '../Modelos/login.interface';
import Swal from 'sweetalert2';
import { Alertas } from '../Control/Alerts';
import { 
  AsignacionFiltroI,
  CantonI,
  CalificacionI,
  CorreoI,
  DireccionI,
  Producto_ServicioI,
  Plan_ServicioI,
  GestionLlamadasI,
  GestorI,
  GestionarPropio,
  GestionarPropioContrato,
  EntidadEncriptado,
  EstadoI,
  EstadoSeguimientoI,
  ExpCalificacionI,
  FiltroGestion,
  FiltroAsignacionesGestores,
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
  UsuariosI, 
  ContratoI,
  FiltroBuscarAsignacionesGestores,
  FiltroAsignacionesGestoresGestion,
  GestionGC,
  Cliente_ContratoI,
  ArchivoEliminar,
  CabeceraDocumentos,
  GestionarPropioUnico,
  FiltroAsignacionesGestoresContratos,
  InformacionSRII,
  CalificadorI,
  ScoreI,
  ContratoPropio,
  ContratoEditarPropio,
  PersonAuxI,GestionLlamadasAuxI,
  RolEI,
  RolESI,
  ContratoAuxI,
  Cabercera_DocumentosI,
  Contrato_VendidoI,
  Tipo_GestionI,
  Medio_ContactadoI,
  Actividad_ComercialI,
  cargaMasiva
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
  //url: string = "http://192.168.0.82:8089/api/";
  //url: string = 'http://192.168.0.82:8086/api/'; //Vale desde la base el david
  //url: string = 'http://192.168.0.83:9082/api/';
  //http:192.168.0.82:8086:http:192.168.0.82:9086

  //   url: string = 'https://localhost/api/';

  // //url: string = 'http://192.168.0.82:8086/api/';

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

  GetServicioFracionadoDesactivos(
    codigo: number,
    rango: number
  ): Observable<ResponseI> {
    let direccion = this.url + 'Servicio/Desactivados' + codigo + ',' + rango;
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
  
  GetServicioFracionadoFiltro(
    variable: string,
    tipo: number
  ): Observable<ResponseI> {
    const cod = encodeURIComponent(variable);
    let direccion = this.url + 'Servicio/Filtro' + cod + ',' + tipo;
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
  
  PostServicio(elemento: ServicioI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Servicio';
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
  
  PutServicio(elemento: ServicioI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Servicio';
    return this.http.put<any>(direccion, Encryptado).pipe(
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

  //********************* USUARIOS *********************** */
  GetUsuariosFracionado(codigo: number, rango: number): Observable<ResponseI> {
    let direccion = this.url + 'Usuarios/Todos' + codigo + ',' + rango;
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

  GetUsuariosFracionadoFiltro(
    variable: string,
    tipo: number
  ): Observable<ResponseI> {
    const cod = encodeURIComponent(variable);
    let direccion = this.url + 'Usuarios/Filtro' + cod + ',' + tipo;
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

  PostUsuarios(elemento: UsuariosI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Usuarios';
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

  PutUsuarios(elemento: UsuariosI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Usuarios';
    return this.http.put<any>(direccion, Encryptado).pipe(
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

  PutUsuariosEdit(usuario: EditUsuarioI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(usuario),
    };
    let direccion = this.url + 'Usuarios/EditUsuario';
    return this.http.put<any>(direccion, Encryptado).pipe(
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

  //********************* GESTORES *********************** */
  GetGestoresTodos(
    codigo: number,
    rango: number,
    tipo: number
  ): Observable<ResponseI> {
    let direccion = this.url + 'Gestor/' + codigo + ',' + rango + ',' + tipo;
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

  GetGestoresFracionado(codigo: number, rango: number): Observable<ResponseI> {
    let direccion = this.url + 'Gestor/Todos' + codigo + ',' + rango;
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

  GetGestoresFracionado2(codigo: number, rango: number): Observable<ResponseI> {
    let direccion = this.url + 'Gestor/Auxiliar' + codigo + ',' + rango;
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

  GetGestoresFracionadoDesactivados(
    codigo: number,
    rango: number
  ): Observable<ResponseI> {
    let direccion = this.url + 'Gestor/Desactivados' + codigo + ',' + rango;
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

  GetGestoresFracionadoFiltro(
    variable: string,
    tipo: number
  ): Observable<ResponseI> {
    const cod = encodeURIComponent(variable);
    let direccion = this.url + 'Gestor/Filtro' + cod + ',' + tipo;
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

  GetGestoresGlobales(
    variable1: string,
    variable2: string
  ): Observable<ResponseI> {
    const cod1 = encodeURIComponent(variable1);
    const cod2 = encodeURIComponent(variable2);
    let direccion = this.url + 'Gestor/Global' + cod1 + ',' + cod2;
    console.log(direccion);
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

  PostGestores(elemento: GestorI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Gestor';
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

  PutGestores(elemento: GestorI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Gestor';
    return this.http.put<any>(direccion, Encryptado).pipe(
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

  //********************* SUBIR UNA IMAGEN AL BACK_END *********************** */
  PotsSubirImagen(data: any): Observable<any> {
    let direccion = this.url + 'SubirImagen/CargarImg';
    const formData = new FormData();
    if (data instanceof File) {
      formData.append('archivo', data);
    }
    formData.append('url', this.url.substring(0, this.url.length - 4));
    return this.http.post<any>(direccion, formData).pipe(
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

  /**********************************SUBIR 1 o * ARCHIVOS*********************************************** */
  PostSubirArchivos(data: File[]): Observable<any> {
    let direccion = this.url + 'FilesUpload/upload';
    const formData = new FormData();

    if (Array.isArray(data)) {
      data.forEach((archivo) => {
        formData.append('archivos', archivo); 
      });
    }

    formData.append('url', this.url.substring(0, this.url.length - 5));
    return this.http.post<any>(direccion, formData).pipe(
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

  PostEliminarArchivoSubido(elemento: ArchivoEliminar): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'FilesUpload/eliminar';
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

  //********************* CABECERA_DETALLE_DOCUMENTOS *********************** */
  GetCDL(codigo: number, rango: number): Observable<ResponseI> {
    let direccion = this.url + 'Cabecera_Documentos/Todos' + codigo + ',' + rango;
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

  GetCDLFiltro(
    variable: string,
    tipo: number
  ): Observable<ResponseI> {
    const cod = encodeURIComponent(variable);
    let direccion = this.url + 'Cabecera_Documentos/Filtro' + cod + ',' + tipo;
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

  PostCD(elemento: CabeceraDocumentos): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Cabecera_Documentos';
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

  PutCD(elemento: Cabercera_DocumentosI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Cabecera_Documentos/Actualizar';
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

  //********************* MENU *********************** */
  GetMenuFracionado(codigo: number, rango: number): Observable<ResponseI> {
    let direccion = this.url + 'Menu/Todos' + codigo + ',' + rango;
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

  GetMenuFracionadoFiltro(
    variable: string,
    tipo: number
  ): Observable<ResponseI> {
    const cod = encodeURIComponent(variable);
    let direccion = this.url + 'Menu/Filtro' + cod + ',' + tipo;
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

  PostMenu(elemento: MenuI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Menu';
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

  PutMenu(elemento: MenuI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Menu';
    return this.http.put<any>(direccion, Encryptado).pipe(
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

  //********************* ROLES *********************** */
  GetRolesFracionado(codigo: number, rango: number): Observable<ResponseI> {
    let direccion = this.url + 'Roles/Todos' + codigo + ',' + rango;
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

  GetRolesFracionadoFiltro(
    variable: string,
    tipo: number
  ): Observable<ResponseI> {
    const cod = encodeURIComponent(variable);
    let direccion = this.url + 'Roles/Filtro' + cod + ',' + tipo;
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

  PostRoles(elemento: RolI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Roles/Agregar';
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

  PutRoles(elemento: RolI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Roles/Actualizar';
    return this.http.put<any>(direccion, Encryptado).pipe(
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

  /**********************************ROLES-ESTADOS******************************** */
  GetRolEstadoFracionado(codigo: number, rango: number): Observable<ResponseI> {
    let direccion = this.url + 'Roles/GetRolesEstadoT' + codigo + ',' + rango;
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

  GetRolEstadosFracionadoFiltro(
    variable: string,
    tipo: number
  ): Observable<ResponseI> {
    const cod = encodeURIComponent(variable);
    let direccion = this.url + 'Roles/GetRolesEstadosFiltro' + cod + ',' + tipo;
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

  PostRolEstado(elemento: RolEI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Roles/rolesEstadoAgregar';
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

  PutRolEstados(elemento: RolEI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Roles/ActualizarRolEstado';
    return this.http.put<any>(direccion, Encryptado).pipe(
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

  /******************************** ROL-ESTADO-SEGUIMIENTO ******************************************* */
  GetRolEstadoSeguimientoFracionado(codigo: number, rango: number): Observable<ResponseI> {
    let direccion = this.url + 'Roles/GetRolesEstadoSeguimienTodos' + codigo + ',' + rango;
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

  GetRolEstadoSeguimientoFracionadoFiltro(
    variable: string,
    tipo: number
  ): Observable<ResponseI> {
    const cod = encodeURIComponent(variable);
    let direccion = this.url + 'Roles/GetRolesEstadoSeguimientoFiltro' + cod + ',' + tipo;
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

  PostRolEstadoSeguimiento(elemento: RolESI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Roles/rolesEstadoSeguimientoAgregar';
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

  PutRolEstadoSeguimiento(elemento: RolESI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Roles/ActualizarRolEstadoSeguimiento';
    return this.http.put<any>(direccion, Encryptado).pipe(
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

  //********************* TIPO SERVICIO *********************** */
  GetTipoServicioFracionado(
    codigo: number,
    rango: number
  ): Observable<ResponseI> {
    let direccion = this.url + 'Tipo_Servicio/Todos' + codigo + ',' + rango;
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

  GetTipoServicioTodosFracionado(
    codigo: number,
    rango: number
  ): Observable<ResponseI> {
    let direccion = this.url + 'Tipo_Servicio/TodosObject' + codigo + ',' + rango;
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

  GetTipoServicioFracionadoDesactivos(
    codigo: number,
    rango: number
  ): Observable<ResponseI> {
    let direccion =
      this.url + 'Tipo_Servicio/Desactivados' + codigo + ',' + rango;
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

  GetT_S_FracionadoFiltro(
    variable: string,
    tipo: number
  ): Observable<ResponseI> {
    const cod = encodeURIComponent(variable);
    let direccion = this.url + 'Tipo_Servicio/Filtro' + cod + ',' + tipo;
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

  PostTipoServicio(elemento: Tipo_ServicioI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Tipo_Servicio';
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

  PutTipoServicio(elemento: Tipo_ServicioI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Tipo_Servicio';
    return this.http.put<any>(direccion, Encryptado).pipe(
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

  //********************* TIPO_GESTION *********************** */
  GetTipoGestionFracionado(
    codigo: number,
    rango: number
  ): Observable<ResponseI> {
    let direccion = this.url + 'Tipo_Gestion/Todos' + codigo + ',' + rango;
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

  GetTipoGestionFracionadoDesactivos(
    codigo: number,
    rango: number
  ): Observable<ResponseI> {
    let direccion =
      this.url + 'Tipo_Gestion/Desactivados' + codigo + ',' + rango;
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

  GetT_G_FracionadoFiltro(
    variable: string,
    tipo: number
  ): Observable<ResponseI> {
    const cod = encodeURIComponent(variable);
    let direccion = this.url + 'Tipo_Gestion/Filtro' + cod + ',' + tipo;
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

  PostTipoGestion(elemento: Tipo_GestionI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Tipo_Gestion';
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

  PutTipoGestion(elemento: Tipo_GestionI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Tipo_Gestion';
    return this.http.put<any>(direccion, Encryptado).pipe(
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

  //********************* MEDIO_CONTACTADO *********************** */
  GetMedioCFracionado(
    codigo: number,
    rango: number
  ): Observable<ResponseI> {
    let direccion = this.url + 'Medio_Contactado/Todos' + codigo + ',' + rango;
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

  GetMedioCFracionadoDesactivos(
    codigo: number,
    rango: number
  ): Observable<ResponseI> {
    let direccion =
      this.url + 'Medio_Contactado/Desactivados' + codigo + ',' + rango;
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

  GetM_C_FracionadoFiltro(
    variable: string,
    tipo: number
  ): Observable<ResponseI> {
    const cod = encodeURIComponent(variable);
    let direccion = this.url + 'Medio_Contactado/Filtro' + cod + ',' + tipo;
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

  PostMedioC(elemento: Medio_ContactadoI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Medio_Contactado';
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

  PutMedioC(elemento: Medio_ContactadoI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Medio_Contactado';
    return this.http.put<any>(direccion, Encryptado).pipe(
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

  //********************* ACTIVIDAD_COMERCIAL *********************** */
  GetACFracionado(
    codigo: number,
    rango: number
  ): Observable<ResponseI> {
    let direccion = this.url + 'Actividad_Comercial/Todos' + codigo + ',' + rango;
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

  GetACFracionadoDesactivos(
    codigo: number,
    rango: number
  ): Observable<ResponseI> {
    let direccion =
      this.url + 'Actividad_Comercial/Desactivados' + codigo + ',' + rango;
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

  GetA_C_FracionadoFiltro(
    variable: string,
    tipo: number
  ): Observable<ResponseI> {
    const cod = encodeURIComponent(variable);
    let direccion = this.url + 'Actividad_Comercial/Filtro' + cod + ',' + tipo;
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
  PostAC(elemento: Actividad_ComercialI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Actividad_Comercial';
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

  PutAC(elemento: Actividad_ComercialI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Actividad_Comercial';
    return this.http.put<any>(direccion, Encryptado).pipe(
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

  //********************* ESTADO *********************** */
  GetEstadoFracionado(
    codigo: number,
    rango: number
  ): Observable<ResponseI> {
    let direccion = this.url + 'Estados/Todos' + codigo + ',' + rango;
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

  GetEstadoFracionadoDesactivos(
    codigo: number,
    rango: number
  ): Observable<ResponseI> {
    let direccion =
      this.url + 'Estados/Desactivados' + codigo + ',' + rango;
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

  GetEstadoFracionadoFiltro(
    variable: string,
    tipo: number
  ): Observable<ResponseI> {
    const cod = encodeURIComponent(variable);
    let direccion = this.url + 'Estados/Filtro' + cod + ',' + tipo;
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

  PostEstado(elemento: EstadoI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Estados';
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

  PutEstado(elemento: EstadoI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Estados';
    return this.http.put<any>(direccion, Encryptado).pipe(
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
  
  //********************* ESTADO_SEGUIMIENTO *********************** */
  GetEstado_SeguimientoFracionado(
    codigo: number,
    rango: number,
    gestor:number
  ): Observable<ResponseI> {
  const direccion = `${this.url}Estados_Seguimiento/Todos/${codigo}/${rango}/${gestor}`;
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
  GetEstado_SeguimientoFracionadoTodos(
    codigo: number,
    rango: number
  ): Observable<ResponseI> {
  const direccion = `${this.url}Estados_Seguimiento/GetTodosEstadoSeguimientoT/${codigo}/${rango}`;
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

  GetEstado_SeguimientoFracionadoDesactivos(
    codigo: number,
    rango: number
  ): Observable<ResponseI> {
    let direccion =
      this.url + 'Estados_Seguimiento/Desactivados' + codigo + ',' + rango;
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

  GetEstado_SeguimientoFracionadoFiltro(
    variable: string,
    tipo: number
  ): Observable<ResponseI> {
    const cod = encodeURIComponent(variable);
    let direccion = this.url + 'Estados_Seguimiento/Filtro' + cod + ',' + tipo;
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

  GetBuscarES(
    variable: string,
    tipo: number
  ): Observable<ResponseI> {
    const cod = encodeURIComponent(variable);
    let direccion = this.url + 'Estados_Seguimiento/BuscarES' + cod + ',' + tipo;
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

  PostEstado_Seguimiento(elemento: EstadoSeguimientoI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Estados_Seguimiento';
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

  PutEstado_Seguimiento(elemento: EstadoSeguimientoI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Estados_Seguimiento';
    return this.http.put<any>(direccion, Encryptado).pipe(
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

  //********************* TIPO_CORREO *********************** */
  GetTipo_CorreoFracionado(
    codigo: number,
    rango: number
  ): Observable<ResponseI> {
    let direccion = this.url + 'Tipo_Correo/Todos' + codigo + ',' + rango;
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

  GetTipo_CorreoFracionadoDesactivos(
    codigo: number,
    rango: number
  ): Observable<ResponseI> {
    let direccion =
      this.url + 'Tipo_Correo/Desactivados' + codigo + ',' + rango;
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

  GetTipo_CorreoFracionadoFiltro(
    variable: string,
    tipo: number
  ): Observable<ResponseI> {
    const cod = encodeURIComponent(variable);
    let direccion = this.url + 'Tipo_Correo/Filtro' + cod + ',' + tipo;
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

  PostTipo_Correo(elemento: Tipo_CorreoI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Tipo_Correo';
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

  PutTipo_Correo(elemento: Tipo_CorreoI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Tipo_Correo';
    return this.http.put<any>(direccion, Encryptado).pipe(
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

  //********************* TIPO_TELEFONO *********************** */
  GetTipo_TelefonoFracionado(
    codigo: number,
    rango: number
  ): Observable<ResponseI> {
    let direccion = this.url + 'Tipo_Telefono/Todos' + codigo + ',' + rango;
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

  GetTipo_TelefonoFracionadoDesactivos(
    codigo: number,
    rango: number
  ): Observable<ResponseI> {
    let direccion =
      this.url + 'Tipo_Telefono/Desactivados' + codigo + ',' + rango;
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

  GetTipo_TelefonoFracionadoFiltro(
    variable: string,
    tipo: number
  ): Observable<ResponseI> {
    const cod = encodeURIComponent(variable);
    let direccion = this.url + 'Tipo_Telefono/Filtro' + cod + ',' + tipo;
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

  PostTipo_Telefono(elemento: Tipo_TelefonoI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Tipo_Telefono';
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

  PutTipo_Telefono(elemento: Tipo_TelefonoI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Tipo_Telefono';
    return this.http.put<any>(direccion, Encryptado).pipe(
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

  //********************* TIPO_DIRECCION *********************** */
  GetTipo_DireccionFracionado(
    codigo: number,
    rango: number
  ): Observable<ResponseI> {
    let direccion = this.url + 'Tipo_Direccion/Todos' + codigo + ',' + rango;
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

  GetTipo_DireccionFracionadoDesactivos(
    codigo: number,
    rango: number
  ): Observable<ResponseI> {
    let direccion =
      this.url + 'Tipo_Direccion/Desactivados' + codigo + ',' + rango;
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

  GetTipo_DireccionFracionadoFiltro(
    variable: string,
    tipo: number
  ): Observable<ResponseI> {
    const cod = encodeURIComponent(variable);
    let direccion = this.url + 'Tipo_Direccion/Filtro' + cod + ',' + tipo;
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

  PostTipo_Direccion(elemento: Tipo_DireccionI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Tipo_Direccion';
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

  PutTipo_Direccion(elemento: Tipo_DireccionI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Tipo_Direccion';
    return this.http.put<any>(direccion, Encryptado).pipe(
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

  //********************* TIPO_LEAD *********************** */
  GetTipo_LeadFracionado(
    codigo: number,
    rango: number
  ): Observable<ResponseI> {
    let direccion = this.url + 'Tipo_Lead/Todos' + codigo + ',' + rango;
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

  GetTipo_LeadFracionadoDesactivos(
    codigo: number,
    rango: number
  ): Observable<ResponseI> {
    let direccion =
      this.url + 'Tipo_Lead/Desactivados' + codigo + ',' + rango;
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

  GetTipo_LeadFracionadoFiltro(
    variable: string,
    tipo: number
  ): Observable<ResponseI> {
    const cod = encodeURIComponent(variable);
    let direccion = this.url + 'Tipo_Lead/Filtro' + cod + ',' + tipo;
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

  PostTipo_Lead(elemento: Tipo_LeadI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Tipo_Lead';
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

  PutTipo_Lead(elemento: Tipo_LeadI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Tipo_Lead';
    return this.http.put<any>(direccion, Encryptado).pipe(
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

  //********************* PAIS *********************** */
  GetPaisFracionado(codigo: number, rango: number): Observable<ResponseI> {
    let direccion = this.url + 'Pais/Todos' + codigo + ',' + rango;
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

  GetPaisFracionadoDesactivos(
    codigo: number,
    rango: number
  ): Observable<ResponseI> {
    let direccion =
      this.url + 'Pais/Desactivados' + codigo + ',' + rango;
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

  GetPaisFracionadoFiltro(
    variable: string,
    tipo: number
  ): Observable<ResponseI> {
    const cod = encodeURIComponent(variable);
    let direccion = this.url + 'Pais/Filtro' + cod + ',' + tipo;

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

  PostPais(elemento: PaisI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Pais';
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

  PutPais(elemento: PaisI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Pais';

    return this.http.put<any>(direccion, Encryptado).pipe(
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

  //********************* PERSONA *********************** */
  GetPersonaFracionado(codigo: number, rango: number): Observable<ResponseI> {
    let direccion = this.url + 'Persona/Todos' + codigo + ',' + rango;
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

  GetPersonaDesactivados(
    codigo: number,
    rango: number,
    cartera: number
  ): Observable<ResponseI> {
    let direccion =
      this.url + 'Persona/Desactivados' + codigo + ',' + rango + ',' + cartera;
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

  GetPersonaFracionadoFiltro(
    variable: string,
    tipo: number
  ): Observable<ResponseI> {
    const cod = encodeURIComponent(variable);
    let direccion = this.url + 'Persona/Filtro' + cod + ',' + tipo;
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

  PostPersona(elemento: PersonaI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Persona';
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
  PostPersonaAuxiliar(elemento: PersonAuxI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Persona/registrar';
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

  PutPersona(elemento: PersonaI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Persona';
    return this.http.put<any>(direccion, Encryptado).pipe(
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

  //********************* PROVINCIA *********************** */
  GetProvinciaFracionado(codigo: number, rango: number): Observable<ResponseI> {
    let direccion = this.url + 'Provincia/Todos' + codigo + ',' + rango;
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

  GetProvinciaFracionadoDesactivos(
    codigo: number,
    rango: number
  ): Observable<ResponseI> {
    let direccion =
      this.url + 'Provincia/Desactivados' + codigo + ',' + rango;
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

  GetProvinciaFracionadoFiltro(
    variable: string,
    tipo: number
  ): Observable<ResponseI> {
    const cod = encodeURIComponent(variable);
    let direccion = this.url + 'Provincia/Filtro' + cod + ',' + tipo;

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

  PostProvincia(elemento: ProvinciaI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Provincia';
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

  PutProvincia(elemento: ProvinciaI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Provincia';

    return this.http.put<any>(direccion, Encryptado).pipe(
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

  //********************* CANTON *********************** */
  GetCantonFracionado(codigo: number, rango: number): Observable<ResponseI> {
    let direccion = this.url + 'Canton/Todos' + codigo + ',' + rango;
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

  GetCantonFracionadoDesactivos(
    codigo: number,
    rango: number
  ): Observable<ResponseI> {
    let direccion =
      this.url + 'Canton/Desactivados' + codigo + ',' + rango;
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

  GetCantonFracionadoFiltro(
    variable: string,
    tipo: number
  ): Observable<ResponseI> {
    const cod = encodeURIComponent(variable);
    let direccion = this.url + 'Canton/Filtro' + cod + ',' + tipo;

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

  PostCanton(elemento: CantonI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Canton';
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

  PutCanton(elemento: CantonI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Canton';

    return this.http.put<any>(direccion, Encryptado).pipe(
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

  //********************* CORREO *********************** */
  GetCorreoFracionado(codigo: number, rango: number): Observable<ResponseI> {
    let direccion = this.url + 'Correos/Todos' + codigo + ',' + rango;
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

  GetCorreoDesactivados(
    codigo: number,
    rango: number,
    cartera: number
  ): Observable<ResponseI> {
    let direccion =
      this.url + 'Correos/Desactivados' + codigo + ',' + rango + ',' + cartera;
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

  GetCorreoFracionadoFiltro(
    variable: string,
    tipo: number
  ): Observable<ResponseI> {
    const cod = encodeURIComponent(variable);
    let direccion = this.url + 'Correos/Filtro' + cod + ',' + tipo;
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

  PostCorreo(elemento: CorreoI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Correos';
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

  PutCorreo(elemento: CorreoI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Correos';
    return this.http.put<any>(direccion, Encryptado).pipe(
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

  //********************* TELEFONO *********************** */
  GetTelefonoFracionado(codigo: number, rango: number): Observable<ResponseI> {
    let direccion = this.url + 'Telefono/Todos' + codigo + ',' + rango;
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

  GetTelefonoDesactivados(
    codigo: number,
    rango: number,
    cartera: number
  ): Observable<ResponseI> {
    let direccion =
      this.url + 'Telefono/Desactivados' + codigo + ',' + rango + ',' + cartera;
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

  GetTelefonoFracionadoFiltro(
    variable: string,
    tipo: number
  ): Observable<ResponseI> {
    const cod = encodeURIComponent(variable);
    let direccion = this.url + 'Telefono/Filtro' + cod + ',' + tipo;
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

  PostTelefono(elemento: TelefonoI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Telefono';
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
  
  PutTelefono(elemento: TelefonoI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Telefono';
    return this.http.put<any>(direccion, Encryptado).pipe(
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

  PutEliminarTelefono(id: number) {
    return this.http.put<any>(`${this.url}Telefono/Eliminar/${id}`, {});
  }

  //********************* CONTRATO *********************** */
  GetContratoFracionado(codigo: number, rango: number): Observable<ResponseI> {
    let direccion = this.url + 'Contrato/Todos' + codigo + ',' + rango;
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

  GetContratoFiltrarContratoUnico(codigo: string, tipo: number): Observable<ResponseI> {
    let direccion = this.url + 'Contrato/FiltrarContratoUnico' + codigo + ',' + tipo;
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
  GetContratoFiltrarContratoXEstadoRecUnico(codigo: string, tipo: number): Observable<ResponseI> {
    let direccion = this.url + 'Contrato/FiltrarContratoUXEstado' + codigo + ',' + tipo;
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
  
  GetContratoDesactivados(
    codigo: number,
    rango: number,
    cartera: number
  ): Observable<ResponseI> {
    let direccion =
      this.url + 'Contrato/Desactivados' + codigo + ',' + rango + ',' + cartera;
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

  GetContratoFracionadoFiltro(
    variable: string,
    tipo: number
  ): Observable<ResponseI> {
    const cod = encodeURIComponent(variable);
    let direccion = this.url + 'Contrato/Filtro' + cod + ',' + tipo;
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

  GetContratosGestorFiltro(
    filtro: FiltroAsignacionesGestoresContratos
  ): Observable<ResponseI> {
    let direccion = this.url + 'Contrato/Filtro';
    const params = new HttpParams({ fromObject: filtro });
    return this.http.get<any>(direccion, { params }).pipe(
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
  GetContratoVendidoFracionado(codigo: number, rango: number): Observable<ResponseI> {
    let direccion = this.url + 'Contrato_Vendido/Todos' + codigo + ',' + rango;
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
  GetContratosVendidosGestorFiltro(
    filtro: FiltroAsignacionesGestoresContratos
  ): Observable<ResponseI> {
    let direccion = this.url + 'Contrato_Vendido/Filtro';
    const params = new HttpParams({ fromObject: filtro });
    return this.http.get<any>(direccion, { params }).pipe(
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

  PostContrato(elemento: ContratoI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Contrato';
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

  PutContrato(elemento: ContratoI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Contrato';
    return this.http.put<any>(direccion, Encryptado).pipe(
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

  GetContratoContactoFracionadoFiltro(filtro: ContratoPropio): Observable<ResponseI> {
    let direccion = this.url + 'Contrato/Contactos';
    const params = new HttpParams({ fromObject: filtro });
    return this.http.get<any>(direccion, { params }).pipe(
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

  GetContratoEditarFracionadoFiltro(filtro: ContratoEditarPropio): Observable<ResponseI> {
    let direccion = this.url + 'Contrato/Editar';
    const params = new HttpParams({ fromObject: filtro });
    return this.http.get<any>(direccion, { params }).pipe(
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

  GetContratoEditarCorreccionFracionadoFiltro(filtro: ContratoEditarPropio): Observable<ResponseI> {
    let direccion = this.url + 'Contrato/Corregir';
    const params = new HttpParams({ fromObject: filtro });
    return this.http.get<any>(direccion, { params }).pipe(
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

  /******************************* CONTRATOS VENDIDOS ****************************************** */
  GetContratosGestorVendidosFiltro(
    filtro: FiltroAsignacionesGestoresContratos
  ): Observable<ResponseI> {
    let direccion = this.url + 'Contrato_Vendido/Filtro';
    const params = new HttpParams({ fromObject: filtro });
    return this.http.get<any>(direccion, { params }).pipe(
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

  PutContratoVendido(elemento: Contrato_VendidoI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Contrato_Vendido';

    return this.http.put<any>(direccion, Encryptado).pipe(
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

  //********************* PARROQUIA *********************** */
  GetParroquiaFracionado(codigo: number, rango: number): Observable<ResponseI> {
    let direccion = this.url + 'Parroquia/Todos' + codigo + ',' + rango;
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

  GetParroquiaFracionadoDesactivos(
    codigo: number,
    rango: number
  ): Observable<ResponseI> {
    let direccion =
      this.url + 'Parroquia/Desactivados' + codigo + ',' + rango;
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

  GetParroquiaFracionadoFiltro(
    variable: string,
    tipo: number
  ): Observable<ResponseI> {
    const cod = encodeURIComponent(variable);
    let direccion = this.url + 'Parroquia/Filtro' + cod + ',' + tipo;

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

  PostParroquia(elemento: ParroquiaI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Parroquia';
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

  PutParroquia(elemento: ParroquiaI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Parroquia';

    return this.http.put<any>(direccion, Encryptado).pipe(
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

  //********************* PERSONA GESTOR SERVICIO *********************** */
  GetPersonaGestorServicioFracionado(
    codigo: number,
    rango: number
  ): Observable<ResponseI> {
    let direccion =
      this.url + 'Persona_Gestor_Servicio/Todos' + codigo + ',' + rango;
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

  GetTodosAsignacionGestorFracionado(
    codigo: number,
    rango: number
  ): Observable<ResponseI> {
    let direccion =
      this.url + 'Persona_Gestor_Servicio/GetAsignacionesGestor' + codigo + ',' + rango;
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

  GetPersonaGestorServicioFiltro(
    filtro: AsignacionFiltroI
  ): Observable<ResponseI> {
    let direccion = this.url + 'Persona_Gestor_Servicio/Filtro';
    const params = new HttpParams({ fromObject: filtro });
    return this.http.get<any>(direccion, { params }).pipe(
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

  GetAsignacionGestorFiltro(
    filtro: FiltroAsignacionesGestoresGestion
  ): Observable<ResponseI> {
    let direccion = this.url + 'Persona_Gestor_Servicio/Buscar';
    const params = new HttpParams({ fromObject: filtro });
    return this.http.get<any>(direccion, { params }).pipe(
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

  GetAsignacionGestorFiltroGestion(
    filtro: FiltroAsignacionesGestoresGestion
  ): Observable<ResponseI> {
    let direccion = this.url + 'Persona_Gestor_Servicio/Asignaciones';
    const params = new HttpParams({ fromObject: filtro });
    return this.http.get<any>(direccion, { params }).pipe(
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
  GetAsignacionGestorFiltroSinGestion(
    filtro: FiltroAsignacionesGestoresGestion
  ): Observable<ResponseI> {
    let direccion = this.url + 'Persona_Gestor_Servicio/AsignacioneSinGestion';
    const params = new HttpParams({ fromObject: filtro });
    return this.http.get<any>(direccion, { params }).pipe(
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

  GetAsignacionGestorCGeneradoFiltro(
    filtro: FiltroAsignacionesGestoresGestion
  ): Observable<ResponseI> {
    let direccion = this.url + 'Persona_Gestor_Servicio/CGenerado';
    const params = new HttpParams({ fromObject: filtro });
    return this.http.get<any>(direccion, { params }).pipe(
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

  GetAsignacionGestorFraccionadoFiltro(
    filtro: GestionarPropio
  ): Observable<ResponseI> {
    let direccion = this.url + 'Persona_Gestor_Servicio/Buscar';
    const params = new HttpParams({ fromObject: filtro });
    return this.http.get<any>(direccion, { params }).pipe(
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

  GetBuscarAsignacionFiltro(
    filtro: FiltroBuscarAsignacionesGestores
  ): Observable<ResponseI> {
    let direccion = this.url + 'Persona_Gestor_Servicio/Busqueda';
    const params = new HttpParams({ fromObject: filtro });
    return this.http.get<any>(direccion, { params }).pipe(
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

  PostPersonaGestorServicio(elemento: Persona_Gestor_ServicioI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Persona_Gestor_Servicio';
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

  PutPersonaGestorServicio(elemento: Persona_Gestor_ServicioI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Persona_Gestor_Servicio';
    return this.http.put<any>(direccion, Encryptado).pipe(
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

  //*********************   DIRECCIONES   *********************** */
  GetDireccionesFracionado(
    codigo: number,
    rango: number
  ): Observable<ResponseI> {
    let direccion = this.url + 'Direccion/Todos' + codigo + ',' + rango;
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

  GetDireccionesFracionadoDesactivados(
    codigo: number,
    rango: number
  ): Observable<ResponseI> {
    let direccion = this.url + 'Direccion/Desactivados' + codigo + ',' + rango;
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

  GetDireccionesFracionadoFiltro(
    variable: string,
    tipo: number
  ): Observable<ResponseI> {
    const cod = encodeURIComponent(variable);
    let direccion = this.url + 'Direccion/Filtro' + cod + ',' + tipo;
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

  PostDirecciones(elemento: DireccionI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Direccion';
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
  
  PutDirecciones(elemento: DireccionI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Direccion';
    return this.http.put<any>(direccion, Encryptado).pipe(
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

  //********************* GESTION *********************** */
  GetGestionFracionado(codigo: number, rango: number): Observable<ResponseI> {
    let direccion = this.url + 'Gestion/Todos' + codigo + ',' + rango;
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

  GetGestionFracionadoFiltro(filtro: FiltroGestion): Observable<ResponseI> {
    let direccion = this.url + 'Gestion/Filtro';
    const params = new HttpParams({ fromObject: filtro });
    return this.http.get<any>(direccion, { params }).pipe(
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
  GetGestionFracionadoMensual(filtro: FiltroGestion): Observable<ResponseI> {
    let direccion = this.url + 'Gestion/GetFiltroMensualGestion';
    const params = new HttpParams({ fromObject: filtro });
    return this.http.get<any>(direccion, { params }).pipe(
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

  GetGestionPersona(filtro: GestionarPropioContrato): Observable<ResponseI> {
    let direccion = this.url + 'Gestion/Persona';
    const params = new HttpParams({ fromObject: filtro });
    return this.http.get<any>(direccion, { params }).pipe(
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

  PutGestionarLlamada(elemento: GestionLlamadasI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Gestion';
    return this.http.put<any>(direccion, Encryptado).pipe(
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

  PostGestionarLlamada(elemento: GestionLlamadasAuxI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Gestion';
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

  //***********************BUSQUEDA EXTERNA**********************/
  GetBusquedaExterna(variable: string, tipo: number): Observable<ResponseI> {
    const cod = encodeURIComponent(variable);
    const direccion = `${this.url}busqueda/consultaGestion?identificacion=${cod}&tipo=${tipo}`;
    return this.http.get<any>(direccion).pipe(
      map((data) => {
        return JSON.parse(this.objeto.decrypt(data['valor']));
      }),
      catchError((error) => {
        this.alerta.ErrorAlRecuperarElementosError(
          'Encriptar-ES8',
          'Error al recuperar o desencriptar los datos'
        );
        throw error;
      })
    );
  }
  GetBusquedaExternaMod(
    identificacion: string,
    tipo: number,
    servicio:number
  ): Observable<ResponseI> {
  const direccion = `${this.url}busqueda/consultaGestion/${identificacion}/${tipo}/${servicio}`;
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

  GetBusquedaApi(
    identificacion: string
  ): Observable<ResponseI> {
  const direccion = `${this.url}ClienteDwh/busquedaApi/${identificacion}`;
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

  //********************* GESTIONAR *********************** */
  GetGestionarFracionadoFiltro(filtro: GestionarPropio): Observable<ResponseI> {
    let direccion = this.url + 'Gestionar/Filtro';
    const params = new HttpParams({ fromObject: filtro });
    return this.http.get<any>(direccion, { params }).pipe(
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

  GetGestionarFracionadoFiltroObj(filtro: GestionarPropioUnico): Observable<ResponseI> {
    let direccion = this.url + 'Gestionar/Filtro';
    const params = new HttpParams({ fromObject: filtro });
    return this.http.get<any>(direccion, { params }).pipe(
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

  GetGestionarFracionado(filtro: GestionGC): Observable<ResponseI> {
    let direccion = this.url + 'Gestionar/Todos';
    const params = new HttpParams({ fromObject: filtro });
    return this.http.get<any>(direccion, { params }).pipe(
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

  GetEst_Predeterminados(tipo: number): Observable<ResponseI> {
    let direccion = this.url + 'Gestionar/Predeterminado' + tipo;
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
  
  //********************* CALIFICACION *********************** */
  GetCalificacionFracionado(codigo: number, rango: number): Observable<ResponseI> {
    let direccion = this.url + 'Calificacion/Todos' + codigo + ',' + rango;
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

  GetCalificacionFracionadoFiltro(
    variable: string,
    tipo: number
  ): Observable<ResponseI> {
    const cod = encodeURIComponent(variable);
    let direccion = this.url + 'Calificacion/Filtro' + cod + ',' + tipo;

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

  PostCalificacion(elemento: CalificacionI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Calificacion';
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

  PutCalificacion(elemento: CalificacionI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Calificacion';

    return this.http.put<any>(direccion, Encryptado).pipe(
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

  //********************* CLIENTE CONTRATO *********************** */
  GetClienteContratoFracionado(codigo: number, rango: number): Observable<ResponseI> {
    let direccion = this.url + 'Cliente_Contrato/Todos' + codigo + ',' + rango;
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

  GetClienteContratoFracionadoDesactivos(
    codigo: number,
    rango: number
  ): Observable<ResponseI> {
    let direccion =
      this.url + 'Cliente_Contrato/Desactivados' + codigo + ',' + rango;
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

  GetClienteContratoFracionadoFiltro(
    variable: string,
    tipo: number
  ): Observable<ResponseI> {
    const cod = encodeURIComponent(variable);
    let direccion = this.url + 'Cliente_Contrato/Filtro' + cod + ',' + tipo;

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

  PostClienteContrato(elemento: Cliente_ContratoI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Cliente_Contrato/Agregar';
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

  GetContratoFiltrarContratoXEstadoSegRecUnico(codigo: string, tipo: number): Observable<ResponseI> {
    let direccion = this.url + 'Cliente_Contrato/FiltrarContratoUXEstadoSeg' + codigo + ',' + tipo;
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

  PutClienteContrato(elemento: Cliente_ContratoI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Cliente_Contrato';

    return this.http.put<any>(direccion, Encryptado).pipe(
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

  //********************* PRODUCTO SERVICIO *********************** */
  GetProductoServicioFracionado(codigo: number, rango: number): Observable<ResponseI> {
    let direccion = this.url + 'Producto_Servicio/Todos' + codigo + ',' + rango;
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

  GetProductoServicioFracionadoFiltro(
    variable: string,
    tipo: number
  ): Observable<ResponseI> {
    const cod = encodeURIComponent(variable);
    let direccion = this.url + 'Producto_Servicio/Filtro' + cod + ',' + tipo;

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

  PostProductoServicio(elemento: Producto_ServicioI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Producto_Servicio';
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

  PutProductoServicio(elemento: Producto_ServicioI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Producto_Servicio';

    return this.http.put<any>(direccion, Encryptado).pipe(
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

  //********************* PLAN SERVICIO *********************** */
  GetPlanServicioFracionado(codigo: number, rango: number): Observable<ResponseI> {
    let direccion = this.url + 'Plan_Servicio/Todos' + codigo + ',' + rango;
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

  GetPlanServicioFracionadoFiltro(
    variable: string,
    tipo: number
  ): Observable<ResponseI> {
    const cod = encodeURIComponent(variable);
    let direccion = this.url + 'Plan_Servicio/Filtro' + cod + ',' + tipo;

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

  PostPlanServicio(elemento: Plan_ServicioI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Plan_Servicio';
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

  PutPlanServicio(elemento: Plan_ServicioI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Plan_Servicio';

    return this.http.put<any>(direccion, Encryptado).pipe(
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

  //********************* INFORMACION RUC *********************** */
  GetInformacionRUCFracionado(codigo: number, rango: number): Observable<ResponseI> {
    let direccion = this.url + 'Informacion_SRI/Todos' + codigo + ',' + rango;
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

  GetInformacionRUCFracionadoFiltro(
    variable: string,
    tipo: number
  ): Observable<ResponseI> {
    const cod = encodeURIComponent(variable);
    let direccion = this.url + 'Informacion_SRI/Filtro' + cod + ',' + tipo;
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

  PostInformacionSRI(elemento: InformacionSRII): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Informacion_SRI';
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

  PutInformacionSRI(elemento: InformacionSRII): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Informacion_SRI';
    return this.http.put<any>(direccion, Encryptado).pipe(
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
  
  //********************* CALIFICADOR *********************** */
  GetCalificadorFracionado(codigo: number, rango: number): Observable<ResponseI> {
    let direccion = this.url + 'Calificador/Todos' + codigo + ',' + rango;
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

  GetCalificadorFracionadoFiltro(
    variable: string,
    tipo: number
  ): Observable<ResponseI> {
    const cod = encodeURIComponent(variable);
    let direccion = this.url + 'Calificador/Filtro' + cod + ',' + tipo;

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

  PostCalificador(elemento: CalificadorI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Calificador';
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

  PutCalificador(elemento: CalificadorI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Calificador';

    return this.http.put<any>(direccion, Encryptado).pipe(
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

  //********************* SCORE *********************** */
  GetScoreFracionado(codigo: number, rango: number): Observable<ResponseI> {
    let direccion = this.url + 'Score/Todos' + codigo + ',' + rango;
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

  GetScoreFracionadoFiltro(
    variable: string,
    tipo: number
  ): Observable<ResponseI> {
    const cod = encodeURIComponent(variable);
    let direccion = this.url + 'Score/Filtro' + cod + ',' + tipo;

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

  PostScore(elemento: ScoreI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Score';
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

  PutScore(elemento: ScoreI): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'Score';

    return this.http.put<any>(direccion, Encryptado).pipe(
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

  //********************* EXTRAS *********************** */
  GetEnvioMensaje(message: string, user: string, tipo: number) {
    return this.http.get(`${this.url}/notificacion?message=${message}&user=${user}&tipo=${tipo}`);
  }

  //********************* CargaMasiva *********************** */
  PostCargaMasiva(elemento: cargaMasiva): Observable<any> {
    let Encryptado: EntidadEncriptado = {
      valor: this.objeto.encriptarAES(elemento),
    };
    let direccion = this.url + 'cargaMasiva';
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
}