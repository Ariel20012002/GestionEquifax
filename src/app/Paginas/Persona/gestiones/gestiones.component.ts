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
  Tipo_TelefonoI,
  FiltroAsignacionesGestoresGestion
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
    this.ListarElementos(1);
    this.GetFiltrarElemento(this.BuscarForms.value);
    this.ServiciosGestor();
    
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
        this.BuscarInfPersona(varin, 0);
        if (ges != '0') {
          let filtro: FiltroAsignacionesGestoresGestion = {
            tipo: 10,
            identificacion: '0',
            nombres_persona: '0',
            servicio: [0],
            gestor: Number(ges)
          };
          this.api
            .GetAsignacionGestorFiltro(filtro)
            .pipe(
              map((tracks) => {
                let datos = tracks['data'];
                this.CargarElemento(datos, 0);
              }),
              catchError((error) => {
                this.loading = false;
                this.alerta.ErrorAlRecuperarElementos();
                throw new Error(error);
              })
            )
            .subscribe();

        }
      } else {        
        this.ServiciosGestor();
        
        if (this.Rol == 'ADMINISTRADOR' || this.Rol == 'SUPERVISOR' || this.Rol == 'COORDINADOR') {
          
          this.BuscarForms.patchValue({
            servicio: this.TodasServicios[this.TodasServicios.length - 1],
          });
          
        } else {
          this.ListarElementos(1);
        }
          
      }
    }
  }

  PaginaEstilo: string = '';
  Animacion() {}

  permisos: ResultadoPermisosI = JSON.parse(localStorage.getItem('usuario')!);
  Usuario: ResultadoGestorI = this.permisos.gestor;
  Rol: string = this.Usuario.ges_rol;
  Menu: ResultadoMenuI[] = this.permisos.menu;
  PaginaActual: ResultadoMenuI = this.Menu.find((elemento) => {
    return elemento.men_url === 'gestiones';
  }) as ResultadoMenuI;
  ConstanteFraccion: number = Number(this.Usuario.usr_fraccion_datos);
  RangoDatos: number = Number(this.Usuario.usr_rango_datos);
  LecturaEscritura: number = Number(this.PaginaActual.men_lectura);
  PaginaNombre: string = this.PaginaActual.men_descripcion;
  loading: boolean = false;

  ServicioGestor: any[] = [];
  TodasServicios: number[] = [];
  Servicio: ResultadoServicioI[] = this.permisos.servicio;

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

  BuscarForms = new FormGroup({
    identificacion: new FormControl('', Validators.required),
    nombres_persona: new FormControl('', Validators.required),
    servicio: new FormControl(0, Validators.required),
    gestor: new FormControl(0, Validators.required),
  });

  ResetBuscarForms() {
    this.BuscarForms.reset({
      identificacion: '',
      nombres_persona: '',
      servicio: 0,
      gestor: 0
    });
  }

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

  GetFiltrarElemento(datos: any) {
    let filtro: FiltroAsignacionesGestoresGestion = {
      tipo: 1,
      identificacion: (datos.identificacion.trim() == ''
        ? '0'
        : datos.identificacion.trim())!,
      nombres_persona: (datos.nombres_persona.trim() == ''
        ? '0'
        : datos.nombres_persona.trim())!,
      servicio:
        datos.servicio == '0' ? this.TodasServicios : [Number(datos.servicio)],
      gestor: datos.gestor
    };

    this.ListaGestionar = [];
    this.loading = true;
    this.api
      .GetAsignacionGestorFiltro(filtro)
      .pipe(
        map((tracks) => {
          console.log(tracks['data']);
          this.ListaGestionar = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this.ListaGestionar.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this.ListaGestionar.length;
            this.FraccionarValores(this.ListaGestionar, this.ConstanteFraccion);
          }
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
  
  ListarElementos(num: number) {
    const CargandoLoad = document.getElementById(
      'Cargando'
    ) as HTMLInputElement;
    CargandoLoad.classList.add('modal--show');
    if (num === 1) {
      this.FraccionDatos = 0;
    }
    let datos = this.BuscarForms.value;

    let filtro: FiltroAsignacionesGestoresGestion = {
      identificacion: (datos.identificacion == ''
        ? '0'
        : datos.identificacion)!,
      nombres_persona: (datos.nombres_persona == ''
        ? '0'
        : datos.nombres_persona)!,
      servicio:
        datos.servicio == 0 ? this.TodasServicios : [Number(datos.servicio)],
      // cartera: [7,10],
      gestor: datos.gestor!,
      tipo: 0,
    }
    this.loading = true;
    this.ListaGestionar = [];
    this.api
      .GetAsignacionGestorFiltro(filtro)
      .pipe(
        map((tracks) => {
          this.ListaGestionar = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this.ListaGestionar.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
            this.ContadorDatosGeneral = 0;
            this.ContadorDatos = 0;
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this.ListaGestionar.length;
            this.FraccionarValores(this.ListaGestionar, this.ConstanteFraccion);
          }
          CargandoLoad.classList.remove('modal--show');
        }),
        catchError((error) => {
          this.loading = false;
          CargandoLoad.classList.remove('modal--show');
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
      .subscribe();
    /*
    if (num === 1) {
      this.ListaGestionar = [];
      this.FraccionDatos = 0;
    }

    this.ListaGestionar = [];
    this.loading = true;
    this.api
      .GetTodosAsignacionGestorFracionado(this.FraccionDatos, this.RangoDatos)
      .pipe(
        map((tracks) => {
          this.ListaGestionar = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this.ListaGestionar.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this.ListaGestionar.length;
            this.FraccionarValores(this.ListaGestionar, this.ConstanteFraccion);
          }
        }),
        catchError((error) => {
          this.loading = false;
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
      .subscribe();
      */
  }

  /************************************** AGREGAR ELEMENTO  ******************************************************** */
  TituloFormulario = '';
  Persona: string = '';

  ActDesControles(num: number) {
    if (num === 0) {
      //inactivos
    }
    if (num === 1) {
      //activos
      this.BusquedaCedulaForms.get('per_identificacion')?.enable();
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
      this.router.navigate(['/gestiones']);
    } else {
      if (this.PaginaEstilo.trim() != '') {
        this.EncerarComponentes();
      } else {
        this.EncerarComponentes();
        this.ListarElementos(1);
      }
    }
  }

  PersonaConsultaForms = new FormGroup({
    per_identificacion: new FormControl(''),
    per_nombrecompleto: new FormControl(''),
  });

  ResetPersonaConsultaForms() {
    this.PersonaConsultaForms.reset({
      per_identificacion: '',
      per_nombrecompleto: ''
    });
  }

  /************************************** EDITAR ELEMENTO  ******************************************************** */
  CargarElemento(datos: any, num: number) {
    this.BusquedaCedulaForms.patchValue({
      per_identificacion: datos.per_identificacion
    });
    
    this.PersonaConsultaForms.patchValue({
      per_identificacion: datos.per_identificacion,
      per_nombrecompleto: datos.per_nombrecompleto
    });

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

  BuscarInfAdicional(tipo: number) {
    let filtro: GestionarPropio = {
      tipo: tipo,
      identificacion: (this.PersonaInf!.per_identificacion == ''
        ? '0'
        : this.PersonaInf!.per_identificacion)!,
      servicio: 0,
    };
    this.api
      .GetAsignacionGestorFraccionadoFiltro(filtro)
      .pipe(
        map((tracks) => {
          const datos = tracks['data'];
          if (!datos || datos.length == 0) {
            this.alerta.NoExistenDatos();
            if (tipo == 7) {
              (<HTMLElement>(
                document.getElementById('ModalGestionesAnteriores')
              )).classList.remove('modal--show');
            }
          } else {
            if (tipo == 2) {
              this.ListaCorreos = datos;
            }
            if (tipo == 3) {
              this.ListaDirecciones = datos;
            }
            if (tipo == 4) {
              this.ListaTelefonos = datos;
            }
          }
        }),
        catchError((error) => {
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
      .subscribe();
  }

  // ****************************************** BUSQUEDA IDENTIFICACION *****************************************************************
  PersonaCedula = new FormControl({ value: 0, disabled: false }, Validators.required);

  BusquedaCedulaForms = new FormGroup({
    per_identificacion: new FormControl('', Validators.required)
  });

  ResetBusquedaCedulaForms() {
    this.BusquedaCedulaForms.reset({
      per_identificacion: '',
    });
  }

  // ****************************************** MODAL AGREGAR CORREOS *****************************************************************
  TituloFormularioAgregarCorreos = '';
  CorreosForms = new FormGroup({
    cor_id: new FormControl(0, Validators.required),
    corr_tip_id: new FormControl('', Validators.required),
    per_id: new FormControl(0, Validators.required),
    cor_mail: new FormControl('', Validators.required),
    cor_descripcion: new FormControl(''),
    cor_predeterminado: new FormControl(true),
    cor_fecha_mod: new FormControl(this.fechas.fecha()),
    cor_esactivo: new FormControl(true),
    cor_origendatos: new FormControl('Gestion_Equifax'),
  });

  ResetCorreosForms() {
    this.CorreosForms.reset({
      cor_id: 0,
      corr_tip_id: '',
      per_id: 0,
      cor_mail: '',
      cor_descripcion: '',
      cor_predeterminado: true,
      cor_fecha_mod: this.fechas.fecha(),
      cor_esactivo: true,
      cor_origendatos: 'Gestion_Equifax',
    });
  }

  TipoCorreoList: Tipo_CorreoI[] = [];

  ListarTipoCorreos() {
    this.api
    .GetTipo_CorreoFracionado(0, 0)
    .pipe(
      map((tracks) => {
        this.TipoCorreoList = tracks['data'];
      })
    )
    .subscribe();
  }

  GuardarObjetoCorreo(datos: any) {

    datos.per_id=Number(datos.per_id);
    datos.corr_tip_id=Number(datos.corr_tip_id);
    datos.cor_predeterminado=datos.cor_predeterminado.toString() === 'true' ? '1' : '0';
    datos.cor_esactivo = datos.cor_esactivo.toString() === 'true' ? '1' : '0';

    if (this.TituloFormularioAgregarCorreos === 'Editar') {
      datos.cor_origendatos =
        datos.cor_origendatos +
        ' UP/' +
        this.Usuario.ges_nombres +
        ' ' +
        this.Usuario.ges_apellidos;
      this.api
        .PutCorreo(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if (exito == 1) {
              this.CerrarModalAgregarCorreos();
              this.alerta.RegistroActualizado();
              this.BuscarInfAdicional(2);
            } else {
              this.alerta.ErrorEnLaPeticion(tracks['mensaje']);
            }
          }),
          catchError((error) => {
            this.alerta.ErrorEnLaOperacion();
            throw new Error(error);
          })
        )
        .subscribe();
    } else {
      datos.cor_origendatos =
        'Gestion_Equifax IN/' +
        this.Usuario.ges_nombres +
        ' ' +
        this.Usuario.ges_apellidos;
      this.api
        .PostCorreo(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if (exito == 1) {
              this.CerrarModalAgregarCorreos();
              this.alerta.RegistroAgregado();
              this.BuscarInfAdicional(2);
            } else {
              this.alerta.ErrorEnLaPeticion(tracks['mensaje']);
            }
          }),
          catchError((error) => {
            this.alerta.ErrorEnLaOperacion();
            throw new Error(error);
          })
        )
        .subscribe();
    }
  }

  AbrirModalAgregarCorreos(num: number) {
    if (num == 0) {
      this.TituloFormularioAgregarCorreos = 'Agregar';
    } else {
      this.TituloFormularioAgregarCorreos = 'Editar';
    }

    
    this.CorreosForms.patchValue({
      per_id: this.PersonaInf?.per_id,
    });
    
    this.PersonaConsultaForms.patchValue({
      per_identificacion: this.PersonaInf.per_identificacion,
      per_nombrecompleto: this.PersonaInf.per_nombrecompleto
    });

    (<HTMLElement>document.getElementById('ModalAgregarCorreos')).classList.add(
      'modal--show'
    );
  }

  CerrarModalAgregarCorreos() {
    (<HTMLElement>(
      document.getElementById('ModalAgregarCorreos')
    )).classList.remove('modal--show');
    this.TituloFormularioAgregarCorreos = '';
    this.ResetCorreosForms();
  }

  CargarElementoAgregarCorreos(datos: any) {
    this.CorreosForms.patchValue({
      cor_id: datos.cor_id,
      corr_tip_id: datos.corr_tip_id,
      per_id: datos.per_id,
      cor_mail: datos.cor_mail,
      cor_descripcion: datos.cor_descripcion,
      cor_predeterminado: datos.cor_predeterminado === '1' ? true : false,
      cor_fecha_mod: this.fechas.fechaFormato(datos.cor_fecha_mod),
      cor_esactivo: datos.cor_esactivo === '1' ? true : false,
      cor_origendatos: datos.cor_origendatos
    });
    this.ListarTipoCorreos();
    this.AbrirModalAgregarCorreos(1);
  }  

  EliminarElementoCorreos(elemento: CorreoI) {
    this.alerta.EliminarRegistro().then((confirmado) => {
      if (confirmado) {
        elemento.cor_esactivo = '3';
        this.api.PutCorreo(elemento).subscribe((x) => {
          this.BuscarInfAdicional(2);
          this.alerta.RegistroEliminado();
        });
      }
    });
  }

  // ****************************************** MODAL AGREGAR DIRECCIONES *****************************************************************
  TituloFormularioAgregarDirecciones = '';
  DireccionesForms = new FormGroup({
    dir_id: new FormControl(0, Validators.required),
    per_id: new FormControl(0, Validators.required),
    dir_tip_id: new FormControl('', Validators.required),
    dir_completa: new FormControl('', Validators.required),
    dir_calle_principal: new FormControl(''),
    dir_calle_secundaria: new FormControl(''),
    dir_referencia: new FormControl(''),
    pais_id: new FormControl('', Validators.required),
    pro_id: new FormControl('', Validators.required),
    cant_id: new FormControl('', Validators.required),
    parr_id: new FormControl('', Validators.required),
    dir_observacion: new FormControl(''),
    dir_fecha_up: new FormControl(this.fechas.fecha()),
    dir_esactivo: new FormControl(true),
    dir_origendatos: new FormControl('Gestion_Equifax'),
  });

  ResetDireccionesForms() {
    this.DireccionesForms.reset({
      dir_id: 0,
      per_id: 0,
      dir_tip_id: '',
      dir_completa: '',
      dir_calle_principal: '',
      dir_calle_secundaria: '',
      dir_referencia: '',
      pais_id: '',
      pro_id: '',
      cant_id: '',
      parr_id: '',
      dir_observacion: '',
      dir_fecha_up: this.fechas.fecha(),
      dir_esactivo: true,
      dir_origendatos: 'Gestion_Equifax',
    });
  }

  TipoDireccionList: Tipo_DireccionI[] = [];

  ListarTipoDirecciones() {
    this.api
      .GetTipo_DireccionFracionado(0, 0)
      .pipe(
        map((tracks) => {
          this.TipoDireccionList = tracks['data'];
        })
      )
      .subscribe();
  }

  AbrirModalAgregarDirecciones(num: number) {
    if (num == 0) {
      this.TituloFormularioAgregarDirecciones = 'Agregar';
    } else {
      this.TituloFormularioAgregarDirecciones = 'Editar';
    }

    this.DireccionesForms.patchValue({
      per_id: this.PersonaInf?.per_id,
    });

    this.PersonaConsultaForms.patchValue({
      per_identificacion: this.PersonaInf.per_identificacion,
      per_nombrecompleto: this.PersonaInf.per_nombrecompleto
    });

    (<HTMLElement>(
      document.getElementById('ModalAgregarDereccion')
    )).classList.add('modal--show');
  }

  CerrarModalAgregarDirecciones() {
    (<HTMLElement>(
      document.getElementById('ModalAgregarDereccion')
    )).classList.remove('modal--show');
    this.TituloFormularioAgregarDirecciones = '';
    this.ResetDireccionesForms();
  }

  GuardarObjetoDirecciones(datos: any) {
    datos.dir_tip_id = Number(datos.dir_tip_id);
    datos.per_id = Number(datos.per_id);
    datos.pais_id = Number(datos.pais_id);
    datos.pro_id = Number(datos.pro_id);
    datos.cant_id = Number(datos.cant_id);
    datos.parr_id = Number(datos.parr_id);
    datos.dir_esactivo = datos.dir_esactivo.toString() === 'true' ? '1' : '0';

    if (this.TituloFormularioAgregarDirecciones === 'Editar') {
      datos.dir_origendatos =
        datos.dir_origendatos +
        ' UP/' +
        this.Usuario.ges_nombres +
        ' ' +
        this.Usuario.ges_apellidos;
      this.api
        .PutDirecciones(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if (exito == 1) {
              this.CerrarModalAgregarDirecciones();
              this.alerta.RegistroActualizado();
              this.BuscarInfAdicional(3);
            } else {
              this.alerta.ErrorEnLaPeticion(tracks['mensaje']);
            }
          }),
          catchError((error) => {
            this.alerta.ErrorEnLaOperacion();
            throw new Error(error);
          })
        )
        .subscribe();
    } else {
      datos.dir_origendatos =
        'Gestion_Equifax IN/' +
        this.Usuario.ges_nombres +
        ' ' +
        this.Usuario.ges_apellidos;
      this.api
        .PostDirecciones(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if (exito == 1) {
              this.CerrarModalAgregarDirecciones();
              this.alerta.RegistroAgregado();
              this.BuscarInfAdicional(3);
            } else {
              this.alerta.ErrorEnLaPeticion(tracks['mensaje']);
            }
          }),
          catchError((error) => {
            this.alerta.ErrorEnLaOperacion();
            throw new Error(error);
          })
        )
        .subscribe();
    }
  }

  CargarElementoAgregarDirecciones(datos: any) {
    this.DireccionesForms.patchValue({
      dir_id: datos.dir_id,
      per_id: datos.per_id,
      dir_tip_id: datos.dir_tip_id,
      dir_completa: datos.dir_completa,
      dir_calle_principal: datos.dir_calle_principal,
      dir_calle_secundaria: datos.dir_calle_secundaria,
      dir_referencia: datos.datos.dir_referencia,
      pais_id: datos.pais_id,
      pro_id: datos.pro_id,
      cant_id: datos.cant_id,
      parr_id: datos.parr_id,
      dir_observacion: datos.dir_observacion,
      dir_fecha_up: this.fechas.fechaFormato(datos.dir_fecha_up),
      dir_esactivo: datos.dir_esactivo === '1' ? true : false,
      dir_origendatos: datos.dir_origendatos,
    });
    this.ListarTipoDirecciones();
    this.ListarPais();
    this.ListarProvincia(datos.pro_id);
    this.ListarCanton(datos.cant_id);
    this.ListarParroquia(datos.parr_id);
    this.AbrirModalAgregarDirecciones(1);
  }

  EliminarElementoDirecciones(elemento: DireccionI) {
    this.alerta.EliminarRegistro().then((confirmado) => {
      if (confirmado) {
        elemento.dir_esactivo = '3';
        this.api.PutDirecciones(elemento).subscribe((x) => {
          this.BuscarInfAdicional(3);
          this.alerta.RegistroEliminado();
        });
      }
    });
  }

  // ****************************************** MODAL AGREGAR TELEFONOS *****************************************************************
  TituloFormularioAgregarTelefonos = '';

  TelefonosForms = new FormGroup({
    telf_id: new FormControl(0, Validators.required),
    per_id: new FormControl('', Validators.required),
    tiptelf_id: new FormControl('', Validators.required),
    idoperadoratelefonica: new FormControl(''),
    telf_detalleplanoperadoratelefonica: new FormControl(''),
    telf_numero: new FormControl('', [Validators.required,this.validar.validarLongitudMinMax(7,13),this.validar.VFN_SoloNumeros()]),
    telf_predeterminado: new FormControl(true),
    telf_estado: new FormControl(''),
    telf_descripcion: new FormControl(''),
    telf_fecha_mod: new FormControl(this.fechas.fecha()),
    telf_esactivo: new FormControl(true),
    telf_origendatos: new FormControl('Gestion_Equifax'),
  });

  ResetTelefonosForms() {
    this.TelefonosForms.reset({
      telf_id: 0,
      per_id: '',
      tiptelf_id: '',
      idoperadoratelefonica: '',
      telf_detalleplanoperadoratelefonica: '',
      telf_numero: '',
      telf_predeterminado: true,
      telf_estado: '',
      telf_descripcion: '',
      telf_fecha_mod: this.fechas.fecha(),
      telf_esactivo: true,
      telf_origendatos: 'Gestion_Equifax',
    });
  }  

  TipoTelefonoList: Tipo_TelefonoI[] = [];

  ListarTipoTelefonos() {
    this.api
    .GetTipo_TelefonoFracionado(0, 0)
    .pipe(
      map((tracks) => {
        this.TipoTelefonoList = tracks['data'];
      })
    )
    .subscribe();
  }

  Operadora: any[] = [
    { id: 1, name: 'MOVISTAR', value: 'MOVISTAR' },
    { id: 2, name: 'CLARO', value: 'CLARO' },
    { id: 3, name: 'CNT', value: 'CNT' },
    { id: 4, name: 'TUENTI', value: 'TUENTI' },
    { id: 5, name: 'OTRO', value: 'OTRO' },
  ];

  PlanOperadoraTelefonica: any[] = [
    { id: 1, name: 'PREPAGO', value: '1' },
    { id: 2, name: 'POSPAGO', value: '2' },
    { id: 3, name: 'EMPRESARIAL', value: '3' },
    { id: 4, name: 'FIJA', value: '4' },
    { id: 5, name: 'OTRO', value: '5' },
  ];

  Estado: any[] = [
    { id: 1, name: 'EQUIVOCADO', value: 'EQUIVOCADO' },
    { id: 2, name: 'INCORRECTO', value: 'INCORRECTO' },
    { id: 3, name: 'NO CONTESTA', value: 'NO CONTESTA' },
    { id: 4, name: 'CONTESTA', value: 'CONTESTA' },
    { id: 5, name: 'BUZON', value: 'BUZON' },
    { id: 6, name: 'NO RECIBE LLAMADAS', value: 'NO RECIBE LLAMADAS' },
    { id: 7, name: 'MENSAJE DE WHATSAPP', value: 'MENSAJE DE WHATSAPP' },
  ];

  GuardarObjetoTelefonos(datos: any) {
    datos.per_id = Number(datos.per_id);
    datos.tiptelf_id = Number(datos.tiptelf_id);
    datos.tel_esactivo = datos.tel_esactivo.toString() === 'true' ? '1' : '0';
    datos.telf_predeterminado = datos.telf_predeterminado.toString() === 'true' ? '1' : '0';
    if (this.TituloFormularioAgregarTelefonos === 'Editar') {
      datos.tel_origendatos =
      datos.tel_origendatos +
      ' UP/' +
      this.Usuario.ges_nombres +
      ' ' +
      this.Usuario.ges_apellidos;
      this.api
        .PutTelefono(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if (exito == 1) {
              this.CerrarModalAgregarTelefonos();
              this.alerta.RegistroActualizado();
              this.BuscarInfAdicional(5);
            } else {
              this.alerta.ErrorEnLaPeticion(tracks['mensaje']);
            }
          }),
          catchError((error) => {
            this.alerta.ErrorEnLaOperacion();
            throw new Error(error);
          })
        )
        .subscribe();
    } else {
      datos.tel_origendatos =
        'Gestion_Equifax IN/' +
        this.Usuario.ges_nombres +
        ' ' +
        this.Usuario.ges_apellidos;
      this.api
        .PostTelefono(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if (exito == 1) {
              this.CerrarModalAgregarTelefonos();
              this.alerta.RegistroAgregado();
              this.BuscarInfAdicional(5);
            } else {
              this.alerta.ErrorEnLaPeticion(tracks['mensaje']);
            }
          }),
          catchError((error) => {
            this.alerta.ErrorEnLaOperacion();
            throw new Error(error);
          })
        )
        .subscribe();
    }
  }  

  AbrirModalAgregarTelefono(num: number) {
    if (num == 0) {
      this.TituloFormularioAgregarTelefonos = 'Agregar';
    } else {
      this.TituloFormularioAgregarTelefonos = 'Editar';
    }

    this.DireccionesForms.patchValue({
      per_id: this.PersonaInf?.per_id,
    });

    this.PersonaConsultaForms.patchValue({
      per_identificacion: this.PersonaInf.per_identificacion,
      per_nombrecompleto: this.PersonaInf.per_nombrecompleto
    });

    (<HTMLElement>(
      document.getElementById('ModalAgregarTelefono')
    )).classList.add('modal--show');
  }
  
  CerrarModalAgregarTelefonos() {
    (<HTMLElement>(
      document.getElementById('ModalAgregarTelefono')
    )).classList.remove('modal--show');
    this.TituloFormularioAgregarTelefonos = '';
    this.ResetTelefonosForms();
  }

  CargarElementoAgregarTelefonos(datos: any) {
    this.TelefonosForms.patchValue({
      telf_id: datos.telf_id,
      per_id: datos.per_id,
      tiptelf_id: datos.tiptelf_id,
      idoperadoratelefonica: datos.idoperadoratelefonica,
      telf_detalleplanoperadoratelefonica: datos.telf_detalleplanoperadoratelefonica,
      telf_numero: datos.telf_numero,
      telf_descripcion: datos.telf_descripcion,
      telf_predeterminado: datos.telf_predeterminado  === '1' ? true : false,
      telf_estado: datos.telf_estado,
      telf_fecha_mod: this.fechas.fechaFormato(datos.telf_fecha_mod),
      telf_esactivo: datos.telf_esactivo === '1' ? true : false,
      telf_origendatos: datos.telf_origendatos
    });
    this.ListarTipoTelefonos();
    this.AbrirModalAgregarTelefono(1);
  }

  EliminarElementoTelefonos(elemento: TelefonoI) {
    this.alerta.EliminarRegistro().then((confirmado) => {
      if (confirmado) {
        elemento.telf_esactivo = '3';
        this.api.PutTelefono(elemento).subscribe((x) => {
          this.BuscarInfAdicional(5);
          this.alerta.RegistroEliminado();
        });
      }
    });
  }

  /*******************   BUSCAR INFORMACION Y VER IMAGEN  **************************** */



  // ****************************************** OTROS ELEMENTOS *****************************************************************
  
  ////////////////////////////////////////  ELEMENTOS DE BUSQUEDA - DIRECCION   ////////////////////////////////////////////////
  PaisList: any[] = [];
  ListarPais()
  {
    this.PaisList = [];
    this.api
      .GetPaisFracionado(this.FraccionDatos, this.RangoDatos)
      .pipe(
      map((tracks) => {
        this.PaisList = tracks['data'];
        //this.DatosTemporalesBusqueda = tracks['data'];
        if (this.PaisList.length === 0) {
          this.loading = false;
          this.alerta.NoExistenDatos();
        } else {

        }
      }),
      catchError((error) => {
        this.loading = false;
        this.alerta.ErrorAlRecuperarElementos();
        throw new Error(error);
      })
    )
    .subscribe();
  }

  SeleccionarPais() {
    let pais_id = this.DireccionesForms.get('pais_id')?.value;
    if (pais_id != null) {
      this.ListarProvincia(pais_id!.toString());
    }
  }

  ProvinciaList: any[] = [];
  ListarProvincia(pais_id: string) {
    this.api
    .GetProvinciaFracionadoFiltro(pais_id, 9)
    .pipe(
      map((tracks) => {
        let datos = tracks['data'];
        this.ProvinciaList = datos;
      })
    )
    .subscribe();
  }  

  SeleccionarProvincia() {
    let pro_id = this.DireccionesForms.get('pro_id')?.value;
    if (pro_id != null) {
      this.ListarCanton(pro_id!.toString());
    }
  }

  CantonList: any[] = [];
  ListarCanton(pro_id: string) {
    this.api
    .GetCantonFracionadoFiltro(pro_id, 9)
    .pipe(
      map((tracks) => {
        let datos = tracks['data'];
        this.CantonList = datos;
      })
    )
    .subscribe();
  }
  
  SeleccionarCanton() {
    let cant_id = this.DireccionesForms.get('cant_id')?.value;
    if (cant_id != null) {
      this.ListarParroquia(cant_id!.toString());
    }
  }

  ParroquiaList: any[] = [];
  ListarParroquia(cant_id: string) {
    this.api
    .GetParroquiaFracionadoFiltro(cant_id, 9)
    .pipe(
      map((tracks) => {
        let datos = tracks['data'];
        this.ParroquiaList = datos;
      })
    )
    .subscribe();
  }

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

  /*********************  FILTRO MODO GENERAL *********************** */
  DatosTemporalesBusqueda: any[] = [];

  FirltroPor: string = '';
  TextoFiltro = new FormControl({ value: '', disabled: true }, [
    Validators.required,
  ]);
  
  FiltrarPor(filtro: string) {
    this.FirltroPor = filtro;
    this.TextoFiltro.patchValue('');
    const inputElement = document.getElementById(
      'TxtFiltro'
    ) as HTMLInputElement;
    const ThIdentificacion = document.getElementById(
      'ThIdentificacion'
    ) as HTMLInputElement;
    const ThNombre = document.getElementById(
      'ThNombre'
    ) as HTMLInputElement;

    ThNombre.style.color = '';
    ThIdentificacion.style.color = '';
    inputElement.disabled = false;
    inputElement.focus();
  }

  FiltrarLista(num: number) {
    const contador = this.TextoFiltro.value!.trim().length!;
    this.EncerarVariablesPaginacion();
    this.TextoFiltro.patchValue(this.TextoFiltro.value!.toUpperCase());
    const ThIdentificacion = document.getElementById(
      'ThIdentificacion'
    ) as HTMLInputElement;
    const ThNombre = document.getElementById(
      'ThNombre'
    ) as HTMLInputElement;

    if (this.FirltroPor === 'Identificacion') {
      let nombre = this.TextoFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaGestionar.filter((elemento) => {
          return elemento.per_identificacion.includes(nombre.toUpperCase());
        });
        this.FraccionarValores(resultado, this.ConstanteFraccion);
      }

      if (contador != 0) {
        ThIdentificacion.style.color = 'red';
      } else {
        ThIdentificacion.style.color = '';
      }
    }

    if (this.FirltroPor === 'Nombre') {
      let nombre = this.TextoFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaGestionar.filter((elemento) => {
          return elemento.per_nombrecompleto.includes(nombre.toUpperCase());
        });
        this.FraccionarValores(resultado, this.ConstanteFraccion);
      }

      if (contador != 0) {
        ThNombre.style.color = 'red';
      } else {
        ThNombre.style.color = '';
      }
    }
  }

  VaciarFiltro() {
    const inputElement = document.getElementById(
      'TxtFiltro'
    ) as HTMLInputElement;
    const ThIdentificacion = document.getElementById(
      'ThIdentificacion'
    ) as HTMLInputElement;
    const ThNombre = document.getElementById(
      'ThNombre'
    ) as HTMLInputElement;
    ThIdentificacion.style.color = '';
    ThNombre.style.color = '';
    inputElement.disabled = true;
    this.FirltroPor = '';
    this.TextoFiltro.patchValue('');
    this.FraccionarValores(
      this.DatosTemporalesBusqueda,
      this.ConstanteFraccion
    );
  }
}
