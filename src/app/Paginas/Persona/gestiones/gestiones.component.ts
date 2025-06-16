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
  GestorI,
  Tipo_CorreoI,
  Tipo_DireccionI,
  Tipo_ServicioI,
  Tipo_TelefonoI
} from 'src/app/Modelos/response.interface';
@Component({
  selector: 'app-gestiones',
  templateUrl: './gestiones.component.html',
  styleUrl: './gestiones.component.css'
})
export class GestionesComponent implements OnInit {
  
  constructor(
    private api: ApiService,
    private alerta: Alertas,
    public fechas: Fechas,
    private cookeService: CookieService,
    private route: ActivatedRoute,
    public validar: TipoDeTexto,
    private router: Router
  ) {}

  ngOnInit(): void {
    let id = this.route.snapshot.paramMap.get('id');
    let per = this.route.snapshot.paramMap.get('per');
    let serv = this.route.snapshot.paramMap.get('serv');
    let ges = this.route.snapshot.paramMap.get('ges');
    if (id == 'O') {
      this.PaginaEstilo = id;
    } else {
      if (per && serv && ges) {
        let varin = {
          identificacion: per,
          serv_id: Number(serv),
        };


      }
    }
  }

  PaginaEstilo: string = '';
  Animacion() {}

  ServicioGestor: any[] = [];
  TodasServicios: number[] = [];
  permisos: ResultadoPermisosI = JSON.parse(localStorage.getItem('usuario')!);
  Usuario: ResultadoGestorI = this.permisos.gestor;
  Rol: string = this.Usuario.ges_rol;
  Menu: ResultadoMenuI[] = this.permisos.menu;
  Servicio: ResultadoServicioI[] = this.permisos.servicio;
  PaginaActual: ResultadoMenuI = this.Menu.find((elemento) => {
    return elemento.men_url === 'gestiones';
  }) as ResultadoMenuI;
  ConstanteFraccion: number = Number(this.Usuario.usr_fraccion_datos);
  RangoDatos: number = Number(this.Usuario.usr_rango_datos);
  LecturaEscritura: number = Number(this.PaginaActual.men_lectura);
  PaginaNombre: string = this.PaginaActual.men_descripcion;
  loading: boolean = false;

  ServiciosGestor() {
    for (let datos of this.Servicio) {
      let servicio: any = {
        serv_id: Number(datos.serv_id),
        serv_descripcion: datos.serv_descripcion,
        serv_nombre: datos.serv_nombre,
        tippserv_nombre: datos.tippserv_nombre,
      };
      this.ServicioGestor.push(servicio);
      this.TodasServicios.push(servicio.serv_id);
    }
  }

  // ****************************************** CONTROLADORES PARA BUSQUEDA *****************************************************************
  OpcionesBusqueda: any[] = [
    { id: 1, name: 'Identificación', value: 1 },
    { id: 2, name: 'Nombre', value: 2 },
    { id: 3, name: 'Teléfono', value: 3 },
    { id: 4, name: 'Email', value: 4 },
    // { id: 5, name: 'CLI_ID', value: 5 },
  ];

  // ****************************************** CONTROLES *****************************************************************
  OpcionesPrioridades: any[] = [
    { id: 0, name: 'Ninguno', value: '0' },
    { id: 1, name: 'SI', value: '1' },
    { id: 2, name: 'NO', value: '2' },
  ];

  ListaEstado: EstadoI[] = [];

  ListarEstado() {
    this.ListaEstado = [];
    this.api
      .GetEstadoFracionado(0, 0)
      .pipe(
        map((tracks) => {
          this.ListaEstado = tracks['data'];
        }),
        catchError((error) => {
          this.loading = false;
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
      .subscribe();
  }

    ListaGestores: GestorI[] = [];

ListarGestores() {
    this.ListaGestores = [];
    this.api
      .GetGestoresFracionadoFiltro('g', 20)
      .pipe(
        map((tracks) => {
          this.ListaGestores = tracks['data'];
        }),
        catchError((error) => {
          this.loading = false;
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
      .subscribe();
  }

  // ****************************************** LISTAR ELEMENTOS *****************************************************************
  ListaGestionar: any[] = [];
  FraccionDatos: number = 0;
  ContadorDatosGeneral: number = 0;

  /************************************** AGREGAR ELEMENTO  ******************************************************** */
  TituloFormulario = '';
  Persona: string = '';

  ActDesControles(num: number) {
    if (num === 0) {
      //inactivos
    }
    if (num === 1) {
      //activos
    }    
  }

  AgregarEditarElemento(num: number) {
    if (num === 1) {
      this.ActDesControles(0);
      this.TituloFormulario = 'Agregar';
      this.ActDesControles(2);
    }
    if (num === 2) {
      this.ActDesControles(0);
      this.TituloFormulario = 'Editar';
      this.ActDesControles(2);
    }
    if (num === 3) {
      this.ActDesControles(0);
      this.TituloFormulario = 'Visualizar';
      this.ActDesControles(0);
    }
  }

  CerrarAgregarEditarElemento() {
    let per = this.route.snapshot.paramMap.get('per');
    let serv = this.route.snapshot.paramMap.get('serv');
    let ges = this.route.snapshot.paramMap.get('ges');

    if (per && serv && ges) {
      this.router.navigate(['/gestionesasignadas']);
    } else {
      if (this.PaginaEstilo.trim() != '') {
        //this.EncerarComponentes();
      } else {
        //this.EncerarComponentes();
        //this.ListarElementos(1);
      }
    }
  }

  // ****************************************** INFORMACION DE LA PERSONA  *****************************************************************
  PersonaInf!: PersonaI | null;
  TipoVistaInfPersona: number = 0;

  BuscarInfPersona(dato: any, tipo: number) {
      const CargandoLoad = document.getElementById(
    'Cargando'
  ) as HTMLInputElement;
  CargandoLoad.classList.add('modal--show');
  this.TipoVistaInfPersona = tipo;
  this.TituloFormulario = 'Gestionar';
  this.ActDesControles(1);
  let filtro: GestionarPropio = {
    tipo: 0,
    identificacion: (dato.identificacion == '' ? '0' : dato.identificacion)!,
    servicio: dato.serv_id,
  };

  this.api
    .GetAsignacionGestorFraccionadoFiltro(filtro)
    .pipe(
      map((tracks) => {
        const datos = tracks['data'];
        if (!datos) {
          this.alerta.NoExistenDatos();
        } else {
          
          this.PersonaInf = datos.persona;
          this.Persona = this.PersonaInf!.per_nombrecompleto;
          /*
          this.ListaProductos = datos.credito;
          this.ListaProductosCount = datos.credito.length;
          const produ = datos.credito[0];
          // this.Producto = produ;
          this.GestionForms.patchValue({
            cli_identificacion: datos.cliente.cli_identificacion,
            // id_gestor: datos.cliente.id_gestor,
          });
          this.SeleccionarProducto(produ.ope_producto, 1);
          this.GetFiltrarElementoPagos();
          */
          this.BuscarComplementos(filtro);
          
        }

        CargandoLoad.classList.remove('modal--show');
      }),
      catchError((error) => {
        CargandoLoad.classList.remove('modal--show');
        this.alerta.ErrorAlRecuperarElementos();
        throw new Error(error);
      })
    )
    .subscribe();
  
  }

  BuscarComplementos(dato: any) {
    (dato.tipo = 1),
    this.api
      .GetAsignacionGestorFraccionadoFiltro(dato)
      .pipe(
      map((tracks) => {
        const datos = tracks['data'];
        if (!datos) {
          this.alerta.NoExistenDatos();
        } else {
          this.ListaCorreos = datos.correos;
          this.ListaDirecciones = datos.direcciones;
          this.ListaTelefonos = datos.telefonos;
        }
      }),
      catchError((error) => {
        this.alerta.ErrorAlRecuperarElementos();
        throw new Error(error);
      })
    )
    .subscribe();
  }

  ListaCorreos: any[] = [];
  ListaDirecciones: any[] = [];
  ListaTelefonos: any[] = [];



  // ****************************************** ENCERAR COMPONENTES *****************************************************************
  EncerarComponentes() {
    //this.ResetGestionForms();
    //this.ResetNotificacionForms();
    /************ variables de Contenido ********** */
    this.loading = false;
    // this.itemBusqueda.patchValue('');
    // this.txtBusqueda.patchValue('');

    this.TituloFormulario = '';
    this.Persona = '';
    this.ListaEstado = [];
    this.PersonaInf = null;
    this.ListaCorreos = [];
    this.ListaDirecciones = [];
    this.ListaTelefonos = [];
    //this.ProductoSeleccionado = null;
    this.ActDesControles(0);
  }

  // ****************************************** PAGINACION *****************************************************************
  DatosCargaMasiva!: any[];
  DatosTemporales: any[] = [];
  ContadorDatos: number = 0;
  RangoPaginacion: number = 0;
  InicioPaginacion: number = 0;
  FinalPaginacion: number = 0;

  FraccionarValores(datos?: any, rango?: number) {
    if (rango != null && datos != null) {
      this.EncerarVariablesPaginacion();
      this.ContadorDatos = datos.length;
      this.DatosTemporales = datos;
      this.RangoPaginacion = rango;
      this.FinalPaginacion = rango;
      this.DatosCargaMasiva = datos.slice(
        this.InicioPaginacion,
        this.FinalPaginacion
      );
    } else {
      this.DatosCargaMasiva = this.DatosTemporales.slice(
        this.InicioPaginacion,
        this.FinalPaginacion
      );
    }
  }

  BtnNextUser(rango?: number) {
    if (rango != null) {
      this.FraccionDatos = this.FraccionDatos + this.RangoDatos;
      //this.ListarElementos(2);
    }
    this.InicioPaginacion = this.InicioPaginacion + this.RangoPaginacion;
    this.FinalPaginacion = this.FinalPaginacion + this.RangoPaginacion;
    this.FraccionarValores();
  }

  BtnPreviousUser(rango?: number) {
    if (rango != null) {
      this.FraccionDatos = this.FraccionDatos - this.RangoDatos;
      //this.ListarElementos(2);
    }

    if (this.InicioPaginacion >= this.RangoPaginacion) {
      this.InicioPaginacion = this.InicioPaginacion - this.RangoPaginacion;
      this.FinalPaginacion = this.FinalPaginacion - this.RangoPaginacion;
      this.FraccionarValores();
    }
  }

  EncerarVariablesPaginacion() {
    this.ContadorDatos = 0;
    this.RangoPaginacion = 0;
    this.InicioPaginacion = 0;
    this.FinalPaginacion = 0;
    this.DatosTemporales = [];
  }
}
