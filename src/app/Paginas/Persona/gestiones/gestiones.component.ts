import { Component , OnInit } from '@angular/core';
import {
  FormControl,
  FormGroup,
  Validators,
  FormArray
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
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
  FiltroAsignacionesGestoresGestion,
  FiltroGestion,
  CalificacionI,
  ServicioI,
  GestionarPropioContrato,
  Tipo_LeadI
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

    this.GestionLlamadaForms.get('per_id')?.valueChanges.subscribe((per_id) => {
      if (per_id) {
        this.CargarDatosPersona(per_id);  // llama al método con el id de la persona
      }
    });

    this.DireccionesForms.get('pais_id')?.valueChanges.subscribe(pais_id => {
      this.ProvinciaList = [];
      this.CantonList = [];
      this.ParroquiaList = [];
      this.DireccionesForms.patchValue({ pro_id: '', cant_id: '', parr_id: '' });
      if (pais_id) this.ListarProvincia(pais_id);
    });

    this.DireccionesForms.get('pro_id')?.valueChanges.subscribe(pro_id => {
      this.CantonList = [];
      this.ParroquiaList = [];
      this.DireccionesForms.patchValue({ cant_id: '', parr_id: '' });
      if (pro_id) this.ListarCanton(pro_id);
    });

    this.DireccionesForms.get('cant_id')?.valueChanges.subscribe(cant_id => {
      this.ParroquiaList = [];
      this.DireccionesForms.patchValue({ parr_id: '' });
      if (cant_id) this.ListarParroquia(cant_id);
    });

    if (id == 'O') {
      this.PaginaEstilo = id;
    } else {
      if (per && serv && ges) {
        let varin = {
          identificacion: per,
          serv_id: Number(serv)
        };
        this.BuscarInfPersona(varin, 0);
        if (ges != '0') {
          let filtro: FiltroGestion = {
            tipo: 10,
            identificacion: '0',
            nombres_persona: '0',
            servicio: [0],
            gestor: Number(ges),
            estado: 0,
            fecha_inicial: this.fechas.fecha(),
            fecha_final: this.fechas.fecha(),
            ultima_gestion: '1'
          };
          this.api
            .GetGestionFracionadoFiltro(filtro)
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
  ListaTelefonosObj: TelefonoI[] = [];
  ListaCorreosObj: CorreoI[] = [];
  ListaTipos: Tipo_LeadI[] = [];

  ExpertosCalificacion: any[] = [
    { id: 1, name: 'Experto nivel 1', value:'1'},
    { id: 2, name: 'Experto nivel 2', value:'2'},
    { id: 3, name: 'Experto nivel 3', value:'3'},
  ];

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

  ListaCalificacion: CalificacionI[] = [];
  ListarCalificacion() {
    this.ListaCalificacion = [];
    this.api
      .GetCalificacionFracionado(0, 0)
      .pipe(
        map((tracks) => {
          this.ListaCalificacion = tracks['data'];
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
  PestanaActiva: string = 'telefonos';
  pestanaActiva: string = 'telefonos2';
  Resultado: string = '';
  Resultado2: string = '';
  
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
  }

  /************************************** AGREGAR ELEMENTO  ******************************************************** */
  TituloFormulario = '';
  Persona: string = '';

  EstadoRUC: any[] = [
    { id: 1, name: 'ACTIVO', value: 'ACTIVO' },
    { id: 2, name: 'SUSPENDIDO', value: 'SUSPENDIDO' },
    { id: 3, name: 'PASIVO', value: 'PASIVO' }
  ];

  ContestaOpc: any[] = [
    { id: 0, name: 'NO', value: '0' },
    { id: 1, name: 'SI', value: '1' }
  ];

  CalificaOpc: any[] = [
    { id: 0, name: 'NO', value: '0' },
    { id: 1, name: 'SI', value: '1' }
  ];

  PendienteVolverLlamarOpc: any[] = [
    { id: 0, name: 'NO', value: '0' },
    { id: 1, name: 'SI', value: '1' }
  ];

  LlamadaPendienteOpc: any[] = [
    { id: 0, name: 'NO', value: '0' },
    { id: 1, name: 'SI', value: '1' }
  ];

  GestionLlamadaForms = new FormGroup(
    {
      gest_id: new FormControl(0, Validators.required),
      ges_id: new FormControl(0, Validators.required),
      serv_id: new FormControl(0, Validators.required),
      per_id: new FormControl(0, Validators.required),
      pgs_id: new FormControl(0),
      gest_id_gestor_asign: new FormControl(0, Validators.required),
      gest_estadoruc: new FormControl('', Validators.required),
      gest_nombrecomercial: new FormControl(''),
      gest_nombrereplegal: new FormControl(''),
      gest_actividadeconomica: new FormControl(''),
      calf_id: new FormControl(''),
      gest_score: new FormControl(''),
      gest_detalleplan: new FormControl(''),
      gest_contesta: new FormControl('', Validators.required),
      gest_califica: new FormControl('', Validators.required),
      gest_volverallamar: new FormControl(false),
      gest_pendientevolverallamar: new FormControl(false),
      gest_detalle: new FormControl(''),
      est_id: new FormControl(''),
      gest_llam_pendiente: new FormControl('', Validators.required),
      gest_llam_fecha_in: new FormControl(this.fechas.fecha()),
      gest_llam_fecha_up: new FormControl(this.fechas.fecha()),
      gest_llam_fecha_gestion: new FormControl(''),
      gest_llam_fecha_volverallamar: new FormControl(''),
      //gest_llam_contactado: new FormControl(''),
      gest_llam_contactos: new FormControl(''),
      gest_llam_correos: new FormControl(''),
      gest_esactivo: new FormControl(true),
      correos: new FormArray([]),
      telefonos: new FormArray([]),
      editable: new FormControl(0),
    },
    {
      validators: [
        this.validar.validarVolverLlamar(),
      ]
    }
  );

  ContratoForms = new FormGroup({
    cont_id: new FormControl( 0, Validators.required),
    per_id: new FormControl(0, Validators.required),
    tplea_id: new FormControl(0, Validators.required),
    cont_contactos: new FormControl(''),
    cont_correos: new FormControl(''),
    cont_direccion: new FormControl('', Validators.required),
    cont_expertenecalificacion: new FormControl(0, Validators.required),
    cont_actividadcomercial: new FormControl('', Validators.required),
    cont_formapago: new FormControl('', Validators.required),
    cont_gestorquegenera: new FormControl(0, Validators.required),
    cont_monto: new FormControl('', Validators.required),
    cont_razonsocial: new FormControl('', Validators.required),
    cont_referencia: new FormControl('', Validators.required),
    cont_ruc: new FormControl('', Validators.required),
    cont_tipoplan: new FormControl('', Validators.required),
    cont_idgestion: new FormControl(0),
    cont_fecha_act: new FormControl(this.fechas.fecha()),
    cont_fecha_desact: new FormControl(this.fechas.fecha()),
    cont_fecha_in: new FormControl(this.fechas.fecha()),
    cont_fecha_mod: new FormControl(this.fechas.fecha()),
    cont_esactivo: new FormControl(true),
    correos2: new FormArray([]),
    telefonos2: new FormArray([])
  });

  ResetContratoForms() {
    this.ContratoForms.reset({
      cont_id: 0,
      per_id: 0,
      tplea_id: 0,
      cont_contactos: '',
      cont_correos: '',
      cont_direccion: '',
      cont_expertenecalificacion: 0,
      cont_actividadcomercial: '',
      cont_formapago: '',
      cont_gestorquegenera: 0,
      cont_monto: '',
      cont_razonsocial: '',
      cont_referencia: '',
      cont_ruc: '',
      cont_tipoplan: '',
      cont_idgestion: 0,
      cont_fecha_act: this.fechas.fecha(),
      cont_fecha_desact: this.fechas.fecha(),
      cont_fecha_in: this.fechas.fecha(),
      cont_fecha_mod: this.fechas.fecha(),
      cont_esactivo: true
    });
  }

  GestionLlamadaFormsModal = new FormGroup(
    {
      gest_id: new FormControl(0),
      ges_id: new FormControl(0),
      serv_id: new FormControl(0),
      per_id: new FormControl(0),
      pgs_id: new FormControl(0),
      gest_id_gestor_asign: new FormControl(0),
      gest_estadoruc: new FormControl(''),
      gest_nombrecomercial: new FormControl(''),
      gest_nombrereplegal: new FormControl(''),
      gest_actividadeconomica: new FormControl(''),
      calf_id: new FormControl(''),
      gest_score: new FormControl(''),
      gest_detalleplan: new FormControl(''),
      gest_contesta: new FormControl(''),
      gest_califica: new FormControl(''),
      gest_volverallamar: new FormControl(false),
      gest_pendientevolverallamar: new FormControl(false),
      gest_detalle: new FormControl(''),
      est_id: new FormControl(''),
      gest_llam_pendiente: new FormControl(''),
      gest_llam_fecha_in: new FormControl(this.fechas.fecha()),
      gest_llam_fecha_up: new FormControl(this.fechas.fecha()),
      gest_llam_fecha_gestion: new FormControl(''),
      gest_llam_fecha_volverallamar: new FormControl(''),
      //gest_llam_contactado: new FormControl(''),
      gest_llam_contactos: new FormControl(''),
      gest_llam_correos: new FormControl(''),
      gest_esactivo: new FormControl(true),
      correos:new FormArray([]),
      telefonos:new FormArray([]),
      editable: new FormControl(0),
    }
  );

  ResetGestionLlamadaForms() {
    this.GestionLlamadaForms.reset({ 
      gest_id: 0,
      ges_id: 0,
      serv_id: 0,
      per_id: 0,
      pgs_id: 0,
      gest_id_gestor_asign: 0,
      gest_estadoruc: '',
      gest_nombrecomercial: '',
      gest_nombrereplegal: '',
      gest_actividadeconomica: '',
      calf_id: '', 
      gest_score: '',
      gest_detalleplan: '',
      gest_contesta: '',
      gest_califica: '',
      gest_volverallamar: false,
      gest_pendientevolverallamar: false,
      gest_detalle: '',
      est_id: '',
      gest_llam_pendiente: '',
      gest_llam_fecha_in: this.fechas.fecha(),
      gest_llam_fecha_up: this.fechas.fecha(),
      gest_llam_fecha_gestion: '',
      gest_llam_fecha_volverallamar: '',
      //gest_llam_contactado: '',
      gest_llam_contactos: '',
      gest_llam_correos: '',
      gest_esactivo: true,
    });
    this.CamposVisuales.patchValue(0);
  }

  ResetGestionLlamadaFormsModal() {
    this.ListaEstado = [];
    this.ListaCalificacion = [];
    this.GestionLlamadaFormsModal.reset({ 
      gest_id: 0,
      ges_id: 0,
      serv_id: 0,
      per_id: 0,
      pgs_id: 0,
      gest_id_gestor_asign: 0,
      gest_estadoruc: '',
      gest_nombrecomercial: '',
      gest_nombrereplegal: '',
      gest_actividadeconomica: '',
      calf_id: '', 
      gest_score: '',
      gest_detalleplan: '',
      gest_contesta: '',
      gest_califica: '',
      gest_volverallamar: false,
      gest_pendientevolverallamar: false,
      gest_detalle: '',
      est_id: '',
      gest_llam_pendiente: '',
      gest_llam_fecha_in: this.fechas.fecha(),
      gest_llam_fecha_up: this.fechas.fecha(),
      gest_llam_fecha_gestion: '',
      gest_llam_fecha_volverallamar: '',
      gest_llam_contactos: '',
      gest_llam_correos: '',
      gest_esactivo: true,
    });
    this.CamposVisuales.patchValue(0);
  }

  ResetGestionLlamadaFormsEspecificos() {
    this.GestionLlamadaForms.patchValue({
      gest_volverallamar: false,
      gest_pendientevolverallamar: false,
      gest_llam_fecha_volverallamar: ''
    });
  }

  ResetGestionFormsLimpiar() {
    this.TituloFormulario = 'Gestionar';
    this.CamposVisuales.patchValue(0);
    this.ListaEstado = [];
    this.ListaCalificacion = [];
    this.GestionLlamadaForms.patchValue({
      gest_id: 0,
      calf_id: '',
      est_id: '',
      gest_llam_contactos: '',
      gest_llam_correos: '',
      gest_llam_fecha_gestion: '',
      gest_detalle: '',
      gest_detalleplan: '',
      gest_score: '',
      gest_volverallamar: false,
      gest_contesta: '',
      gest_califica: '',
      gest_pendientevolverallamar: false,
      gest_llam_pendiente: '',
      gest_llam_fecha_volverallamar: '',
      editable: 0,
    });    
  }

  ResetSeleccionadosCheckBox() {
    this.correosFormArray.controls.forEach(control => {
      control.get('seleccionado')?.setValue(false);
    });
      
    this.telefonosFormArray.controls.forEach(control => {
      control.get('seleccionado')?.setValue(false);
    });
  }

  ResetGestionFormsNoContactado() {
    let tipo = 0;
    this.api
    .GetEst_Predeterminados(tipo)
    .pipe(
      map((tracks) => {
        let datos = tracks['data'][0];
        if (datos.length == 0) {
          this.alerta.NoExistenDatos();
        } else {
          this.GestionLlamadaForms.patchValue({
            gest_id: 0,
            est_id: datos.est_id,
            gest_detalle: 'NO CONTESTA A LOS NÚMEROS REGISTRADOS'
          });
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

  VolverLlamarCheck() {
    this.GestionLlamadaForms.patchValue({
      gest_pendientevolverallamar: false,
      gest_llam_fecha_volverallamar: ''
    });
  }

  UltimaGestion() {
    let filtro: FiltroGestion = {
      tipo: 12,
      identificacion: this.GestionLlamadaForms.get('per_id')?.value.toString()!,
      nombres_persona: this.GestionLlamadaForms.get('pgs_id')?.value.toString()!,
      servicio: [0],
      gestor: Number(this.Usuario.ges_id),
      estado: 0,
      fecha_inicial: this.fechas.fecha(),
      fecha_final: this.fechas.fecha(),
      ultima_gestion: '1',
    };
    this.api
      .GetGestionFracionadoFiltro(filtro)
      .pipe(
        map((tracks) => {
          let datos = tracks['data'];
          if (datos == null) {
            this.alerta.NoExistenDatos();
          } else {
            this.CargarElemento(datos, 0);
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

  ActDesControles(num: number) {
    if (num === 0) {
      //inactivos
      this.GestionLlamadaForms.get('gest_id')?.disable();
      this.GestionLlamadaForms.get('ges_id').disable();
      this.GestionLlamadaForms.get('serv_id').disable();
      this.GestionLlamadaForms.get('per_id').disable();
      this.GestionLlamadaForms.get('pgs_id').disable();
      this.GestionLlamadaForms.get('gest_id_gestor_asign').disable();
      this.GestionLlamadaForms.get('gest_estadoruc').disable();
      this.GestionLlamadaForms.get('gest_nombrecomercial').disable();
      this.GestionLlamadaForms.get('gest_nombrereplegal').disable();
      this.GestionLlamadaForms.get('gest_actividadeconomica').disable();
      this.GestionLlamadaForms.get('calf_id').disable();
      this.GestionLlamadaForms.get('gest_score').disable();
      this.GestionLlamadaForms.get('gest_detalleplan').disable();
      this.GestionLlamadaForms.get('gest_contesta').disable();
      this.GestionLlamadaForms.get('gest_califica').disable();
      this.GestionLlamadaForms.get('gest_volverallamar').disable();
      this.GestionLlamadaForms.get('gest_pendientevolverallamar').disable();
      this.GestionLlamadaForms.get('gest_detalle').disable();
      this.GestionLlamadaForms.get('est_id').disable();
      this.GestionLlamadaForms.get('gest_llam_pendiente').disable();
      this.GestionLlamadaForms.get('gest_llam_fecha_in').disable();
      this.GestionLlamadaForms.get('gest_llam_fecha_up').disable();
      this.GestionLlamadaForms.get('gest_llam_fecha_gestion').disable();
      this.GestionLlamadaForms.get('gest_llam_fecha_volverallamar').disable();
      //this.GestionLlamadaForms.get('gest_llam_contactado').disable();
      this.GestionLlamadaForms.get('gest_llam_contactos').disable();
      this.GestionLlamadaForms.get('gest_llam_correos').disable();
      this.GestionLlamadaForms.get('gest_esactivo').disable();

      this.ContratoForms.get('cont_id')?.disable()
      this.ContratoForms.get('per_id')?.disable()
      this.ContratoForms.get('tpl_id')?.disable()
      this.ContratoForms.get('cont_contactos')?.disable()
      this.ContratoForms.get('cont_correos')?.disable()
      this.ContratoForms.get('cont_direccion')?.disable()
      this.ContratoForms.get('cont_expertenecalificacion')?.disable()
      this.ContratoForms.get('cont_actividadcomercial')?.disable()
      this.ContratoForms.get('cont_formapago')?.disable()
      this.ContratoForms.get('cont_gestorquegenera')?.disable()
      this.ContratoForms.get('cont_monto')?.disable()
      this.ContratoForms.get('cont_razonsocial')?.disable()
      this.ContratoForms.get('cont_referencia')?.disable();
      this.ContratoForms.get('cont_ruc')?.disable()
      this.ContratoForms.get('cont_monto')?.disable()
      this.ContratoForms.get('cont_tipoplan')?.disable();
      this.ContratoForms.get('cont_idgestion')?.disable();
      this.ContratoForms.get('cont_fecha_act')?.disable()
      this.ContratoForms.get('cont_fecha_desact')?.disable()
      this.ContratoForms.get('cont_fecha_in')?.disable();
      this.ContratoForms.get('cont_fecha_mod')?.disable();
      this.ContratoForms.get('cor_esactivo')?.disable();
    }
    if (num === 1) {
      //activos
      this.BusquedaCedulaForms.get('per_identificacion')?.enable();
      this.GestionLlamadaForms.get('gest_id')?.enable();
      this.GestionLlamadaForms.get('ges_id').enable();
      this.GestionLlamadaForms.get('serv_id').enable();
      this.GestionLlamadaForms.get('per_id').enable();
      this.GestionLlamadaForms.get('pgs_id').enable();
      this.GestionLlamadaForms.get('gest_id_gestor_asign').enable();
      this.GestionLlamadaForms.get('gest_estadoruc').enable();
      this.GestionLlamadaForms.get('gest_nombrecomercial').enable();
      this.GestionLlamadaForms.get('gest_nombrereplegal').enable();
      this.GestionLlamadaForms.get('gest_actividadeconomica').enable();
      this.GestionLlamadaForms.get('calf_id').enable();
      this.GestionLlamadaForms.get('gest_score').enable();
      this.GestionLlamadaForms.get('gest_detalleplan').enable();
      this.GestionLlamadaForms.get('gest_contesta').enable();
      this.GestionLlamadaForms.get('gest_califica').enable();
      this.GestionLlamadaForms.get('gest_volverallamar').enable();
      this.GestionLlamadaForms.get('gest_pendientevolverallamar').enable();
      this.GestionLlamadaForms.get('gest_detalle').enable();
      this.GestionLlamadaForms.get('est_id').enable();
      this.GestionLlamadaForms.get('gest_llam_pendiente').enable();
      this.GestionLlamadaForms.get('gest_llam_fecha_in').enable();
      this.GestionLlamadaForms.get('gest_llam_fecha_up').enable();
      this.GestionLlamadaForms.get('gest_llam_fecha_gestion').enable();
      this.GestionLlamadaForms.get('gest_llam_fecha_volverallamar').enable();
      //this.GestionLlamadaForms.get('gest_llam_contactado').enable();
      this.GestionLlamadaForms.get('gest_llam_contactos').enable();
      this.GestionLlamadaForms.get('gest_llam_correos').enable();
      this.GestionLlamadaForms.get('gest_esactivo').enable();

      this.ContratoForms.get('cont_id')?.enable()
      this.ContratoForms.get('per_id')?.enable()
      this.ContratoForms.get('tpl_id')?.enable()
      this.ContratoForms.get('cont_contactos')?.enable()
      this.ContratoForms.get('cont_correos')?.enable()
      this.ContratoForms.get('cont_direccion')?.enable()
      this.ContratoForms.get('cont_expertenecalificacion')?.enable()
      this.ContratoForms.get('cont_actividadcomercial')?.enable()
      this.ContratoForms.get('cont_formapago')?.enable()
      this.ContratoForms.get('cont_gestorquegenera')?.enable()
      this.ContratoForms.get('cont_monto')?.enable()
      this.ContratoForms.get('cont_razonsocial')?.enable()
      this.ContratoForms.get('cont_referencia')?.enable()
      this.ContratoForms.get('cont_ruc')?.enable()
      this.ContratoForms.get('cont_monto')?.enable()
      this.ContratoForms.get('cont_tipoplan')?.enable()
      this.ContratoForms.get('cont_idgestion')?.enable()
      this.ContratoForms.get('cont_fecha_act')?.enable()
      this.ContratoForms.get('cont_fecha_desact')?.enable()
      this.ContratoForms.get('cont_fecha_in')?.enable()
      this.ContratoForms.get('cont_fecha_mod')?.enable()
      this.ContratoForms.get('cor_esactivo')?.enable()

      this.InformacionForms.get('tipo_servicio').disable();
      this.InformacionForms.get('servicio').disable();
      this.InformacionForms.get('descripcion').disable();

      this.GestionLlamadaFormsModal.get('gest_id')?.disable();
      this.GestionLlamadaFormsModal.get('ges_id').disable();
      this.GestionLlamadaFormsModal.get('serv_id').disable();
      this.GestionLlamadaFormsModal.get('per_id').disable();
      this.GestionLlamadaFormsModal.get('pgs_id').disable();
      this.GestionLlamadaFormsModal.get('gest_id_gestor_asign').disable();
      this.GestionLlamadaFormsModal.get('gest_estadoruc').disable();
      this.GestionLlamadaFormsModal.get('gest_nombrecomercial').disable();
      this.GestionLlamadaFormsModal.get('gest_nombrereplegal').disable();
      this.GestionLlamadaFormsModal.get('gest_actividadeconomica').disable();
      this.GestionLlamadaFormsModal.get('calf_id').disable();
      this.GestionLlamadaFormsModal.get('gest_score').disable();
      this.GestionLlamadaFormsModal.get('gest_detalleplan').disable();
      this.GestionLlamadaFormsModal.get('gest_contesta').disable();
      this.GestionLlamadaFormsModal.get('gest_califica').disable();
      this.GestionLlamadaFormsModal.get('gest_volverallamar').disable();
      this.GestionLlamadaFormsModal.get('gest_pendientevolverallamar').disable();
      this.GestionLlamadaFormsModal.get('gest_detalle').disable();
      this.GestionLlamadaFormsModal.get('est_id').disable();
      this.GestionLlamadaFormsModal.get('gest_llam_pendiente').disable();
      this.GestionLlamadaFormsModal.get('gest_llam_fecha_in').disable();
      this.GestionLlamadaFormsModal.get('gest_llam_fecha_up').disable();
      this.GestionLlamadaFormsModal.get('gest_llam_fecha_gestion').disable();
      this.GestionLlamadaFormsModal.get('gest_llam_fecha_volverallamar').disable();
      //this.GestionLlamadaFormsModal.get('gest_llam_contactado').disable();
      this.GestionLlamadaFormsModal.get('gest_llam_contactos').disable();
      this.GestionLlamadaFormsModal.get('gest_llam_correos').disable();
      this.GestionLlamadaFormsModal.get('gest_esactivo').disable();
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

  GuardarObjeto(datos: any) {
    const minDate = new Date('1969-12-31').toISOString().split('T')[0];
    
    /*
    datos.ges_id = Number(datos.ges_id);
    datos.serv_id = Number(datos.serv_id);
    datos.per_id = Number(datos.per_id);
    datos.pgs_id = Number(datos.pgs_id);
    */
    //datos.gest_id_gestor_asign = Number(datos.gest_id_gestor_asign);
    //datos.gest_estadoruc = Number(datos.gest_estadoruc);
    datos.calf_id = Number(datos.calf_id);
    /*
    datos.gest_contesta = datos.gest_contesta.toString() === 'true' ? '1' : '0';
    datos.gest_califica = datos.gest_califica.toString() === 'true' ? '1' : '0';
    */
    datos.gest_volverallamar = datos.gest_volverallamar.toString() === 'true' ? '1' : '0';
    datos.gest_pendientevolverallamar = datos.gest_pendientevolverallamar.toString() === 'true' ? '1' : '0';
    datos.est_id = Number(datos.est_id);
    //datos.gest_llam_pendiente = datos.gest_llam_pendiente.toString() === 'true' ? '1' : '0';
    datos.gest_llam_fecha_volverallamar =
      datos.gest_llam_fecha_volverallamar == ''
        ? minDate
        : datos.gest_llam_fecha_volverallamar;
    datos.gest_llam_fecha_gestion = this.fechas.fechaActualCorta();
    datos.gest_esactivo = datos.gest_esactivo.toString() === 'true' ? '1' : '0';

    if (this.TituloFormulario === 'Editar') {
      this.api
        .PutGestionarLlamada(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if (exito == 1) {
              this.ListarElementos(1);
              this.CerrarAgregarEditarElemento();
              this.EncerarComponentes();
              this.TextoFiltro.patchValue('');
              this.alerta.RegistroActualizado();
            } else {
              this.alerta.ErrorEnLaPeticion(tracks['mensaje']);
              this.ActDesControles(0);
              this.ActDesControles(2);
            }
          }),
          catchError((error) => {
            this.alerta.ErrorEnLaOperacion();
            this.ActDesControles(0);
            this.ActDesControles(2);
            throw new Error(error);
          })
        )
      .subscribe();
    } else {
      this.api
        .PostGestionarLlamada(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if (exito == 1) {
              this.CerrarAgregarEditarElemento();
              this.TextoFiltro.patchValue('');
              this.alerta.RegistroAgregado();
            } else {
              this.alerta.ErrorEnLaPeticion(tracks['mensaje']);
              this.ActDesControles(1);
            }
          }),
          catchError((error) => {
            this.alerta.ErrorEnLaOperacion();
            this.ActDesControles(1);
            throw new Error(error);
          })
        )
      .subscribe();
    }
  }

  GuardarObjetoContrato(datos: any) {
    datos.per_id = Number(datos.per_id);
    datos.tplea_id = Number(datos.tplea_id);
    datos.cont_expertenecalificacion = Number(datos.cont_expertenecalificacion);
    datos.cont_gestorquegenera = datos.cont_gestorquegenera.toString();
    datos.cont_esactivo = datos.cont_esactivo.toString() === 'true' ? '1' : '0';
    if (this.TituloFormulario === 'Editar') {
      this.api
      .PutContrato(datos)
      .pipe(
        map((tracks) => {
          const exito = tracks['exito'];
          if(exito == 1) {
            this.ListarElementos(1);
            this.CerrarAgregarEditarElemento();
            this.EncerarComponentes();
            this.TextoFiltro.patchValue('');
            this.alerta.RegistroActualizado();
          }
          else { 
            this.alerta.ErrorEnLaPeticion(tracks['mensaje']);
            this.ActDesControles(0);
            this.ActDesControles(2);
          }
          
        }),
        catchError((error) => {
          this.alerta.ErrorEnLaOperacion();
          this.ActDesControles(0);
          this.ActDesControles(2);
          throw new Error(error);
        })
      )
      .subscribe();
    } else {      
      this.api
      .PostContrato(datos)
      .pipe(
        map((tracks) => {
          const exito = tracks['exito'];
          if(exito == 1) {
            this.CerrarAgregarEditarElemento();
            this.TextoFiltro.patchValue('');
            this.alerta.RegistroAgregado();
          }
          else {
            this.alerta.ErrorEnLaPeticion(tracks['mensaje']);
            this.ActDesControles(1);
          }          
        }),
        catchError((error) => {
          this.alerta.ErrorEnLaOperacion();
          this.ActDesControles(1);
          throw new Error(error);
        })
      )
      .subscribe();
    }
  }

  /************************************** EDITAR ELEMENTO  ******************************************************** */
  CargarElemento(datos: any, num: number) {
    this.GestionLlamadaForms.patchValue({
      gest_id: 0,
      ges_id: datos.ges_id,
      serv_id: datos.serv_id,
      per_id: datos.per_id,
      pgs_id: datos.pgs_id,
      gest_id_gestor_asign: datos.gest_id_gestor_asign,
      gest_estadoruc: datos.gest_estadoruc,
      gest_nombrecomercial: datos.gest_nombrecomercial,
      gest_nombrereplegal: datos.gest_nombrereplegal,
      gest_actividadeconomica: datos.gest_actividadeconomica,
      calf_id: datos.calf_id ? datos.calf_id: '',
      gest_score: datos.gest_score,
      gest_detalleplan: datos.gest_detalleplan,
      gest_contesta: datos.gest_contesta,
      gest_califica: datos.gest_califica,
      gest_volverallamar: datos.gest_volverallamar == '1' ? true : false,
      gest_pendientevolverallamar: datos.gest_pendientevolverallamar == '1' ? true : false,
      gest_detalle: datos.gest_detalle,
      est_id: datos.est_id,
      gest_llam_pendiente: datos.gest_llam_pendiente,
      gest_llam_fecha_in: this.fechas.fechaFormato(datos.gest_llam_fecha_in),
      gest_llam_fecha_up: this.fechas.fechaFormato(datos.gest_llam_fecha_up),
      gest_llam_fecha_gestion: datos.gest_llam_fecha_gestion == null ? '' : '',
      gest_llam_fecha_volverallamar: datos.gest_llam_fecha_volverallamar == '0' 
        ? '' : this.fechas.fechaCortaFormato(datos.gest_llam_fecha_volverallamar),
      gest_llam_contactos: datos.gest_llam_contactos,
      gest_llam_correos: datos.gest_llam_correos,
      gest_esactivo: datos.gest_esactivo == '1' ? true : false
    });

    const contactosSeleccionados = datos.gest_llam_contactos
      ? datos.gest_llam_contactos.split(',').map((x: string) => x.trim())
      : [];
    const correosSeleccionados = datos.gest_llam_correos
      ? datos.gest_llam_correos.split(',').map((x: string) => x.trim())
      : [];

    this.CargarDatosPersona(datos.per_id);

    setTimeout(() => {
      this.ListaTelefonosObj.forEach((tel, i) => {
        const seleccionado = contactosSeleccionados.includes(tel.telf_numero);
        this.telefonosFormArray.at(i).get('seleccionado')?.setValue(seleccionado);
      });

      this.ListaCorreosObj.forEach((cor, i) => {
        const seleccionado = correosSeleccionados.includes(cor.cor_mail);
        this.correosFormArray.at(i).get('seleccionado')?.setValue(seleccionado);
      });

      this.ObtenerSeleccionadosC(); 
    }, 500); 

    this.GestionLlamadaFormsModal.patchValue({
      gest_id: 0,
      ges_id: datos.ges_id,
      serv_id: datos.serv_id,
      per_id: datos.per_id,
      pgs_id: datos.pgs_id,
      gest_id_gestor_asign: datos.gest_id_gestor_asign,
      gest_estadoruc: datos.gest_estadoruc,
      gest_nombrecomercial: datos.gest_nombrecomercial,
      gest_nombrereplegal: datos.gest_nombrereplegal,
      gest_actividadeconomica: datos.gest_actividadeconomica,
      calf_id: datos.calf_id,
      gest_score: datos.gest_score,
      gest_detalleplan: datos.gest_detalleplan,
      gest_contesta: datos.gest_contesta,
      gest_califica: datos.gest_califica,
      gest_volverallamar: datos.gest_volverallamar == '1' ? true : false,
      gest_pendientevolverallamar: datos.gest_pendientevolverallamar,
      gest_detalle: datos.gest_detalle,
      est_id: datos.est_id,
      gest_llam_pendiente: datos.gest_llam_pendiente,
      gest_llam_fecha_in: this.fechas.fechaFormato(datos.gest_llam_fecha_in),
      gest_llam_fecha_up: this.fechas.fechaFormato(datos.gest_llam_fecha_up),
      gest_llam_fecha_gestion: datos.gest_llam_fecha_gestion == null ? '' : '',
      gest_llam_fecha_volverallamar: datos.gest_llam_fecha_volverallamar == '0' 
        ? '' : this.fechas.fechaCortaFormato(datos.gest_llam_fecha_volverallamar),
      gest_llam_contactos: datos.gest_llam_contactos,
      gest_llam_correos: datos.gest_llam_correos,
      gest_esactivo: datos.gest_esactivo == '1' ? true : false
    });

    this.ListarEstado();
    this.ListarCalificacion();
    this.TituloFormulario = 'Gestionar';
  }

  // ****************************************** INFORMACION DEL CLIENTE (PERSONA)  *****************************************************************
  PersonaInf!: PersonaI | null;
  ServicioInf!: ServicioI | null;
  TipoVistaInfPersona: number = 0;
  AsignacionInf!: Persona_Gestor_ServicioI | null;

  InformacionForms = new FormGroup(
    {
      tipo_servicio: new FormControl(''),
      servicio: new FormControl(''),
      descripcion: new FormControl(''),
    }
  );

  ResetInformacionForms() {
    this.InformacionForms.reset({ 
      tipo_servicio: '',
      servicio: '',
      descripcion: '',
    });
  }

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
    .GetGestionarFracionadoFiltro(filtro)
    .pipe(
      map((tracks) => {
        const datos = tracks['data'];
        if (!datos) {
          this.alerta.NoExistenDatos();
        } else {
          this.PersonaInf = datos.persona;
          this.Persona = this.PersonaInf!.per_nombrecompleto;
          this.AsignacionInf = datos.asignacion;
          this.GestionLlamadaForms.patchValue({
            per_id: datos.persona.per_id,
            serv_id: datos.asignacion.serv_id,
            pgs_id: datos.asignacion.pgs_id,
            ges_id: datos.asignacion.ges_idasignado,
            gest_id_gestor_asign: datos.asignacion.ges_idasignado
          });
          this.InformacionForms.patchValue({
            tipo_servicio: datos.asignacion.tipo_servicio,
            servicio: datos.asignacion.servicio,
            descripcion: datos.asignacion.descripcion,
          });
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

  BuscarInfPersonaContrato(dato: any, tipo: number) {
    const CargandoLoad = document.getElementById(
      'Cargando'
    ) as HTMLInputElement;
    CargandoLoad.classList.add('modal--show');
    this.TipoVistaInfPersona = tipo;
    this.TituloFormulario = 'Contrato';
    this.ActDesControles(1);
    let filtro: GestionarPropioContrato = {
      tipo: 0,
      identificacion: (dato.identificacion == '' ? '0' : dato.identificacion)!
    };
    
    this.api
    .GetGestionPersona(filtro)   
    .pipe(
      map((tracks) => {
        const datos = tracks['data'];
        if (!datos) {
          this.alerta.NoExistenDatos();
        } else {
          this.PersonaInf = datos.persona;
          this.Persona = this.PersonaInf!.per_nombrecompleto;
          this.AsignacionInf = datos.asignacion;
          this.ContratoForms.patchValue({
            per_id: datos.persona.per_id,
            cont_gestorquegenera: datos.asignacion.ges_idasignado
          });
          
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
      .GetGestionarFracionadoFiltro(dato)
      .pipe(
      map((tracks) => {
        const datos = tracks['data'];
        if (!datos) {
          this.alerta.NoExistenDatos();
        } else {
          this.ListaCorreos = datos.correos;
          this.ListaDirecciones = datos.direcciones;
          this.ListaTelefonos = datos.telefonos;
          //this.ListaPersonaGestorServicio = datos.asignaciones
        }
      }),
      catchError((error) => {
        this.alerta.ErrorAlRecuperarElementos();
        throw new Error(error);
      })
    )
    .subscribe();
  }

  // ****************************************** INFORMACION ADICIONAL DEL CLIENTE (PERSONA)  *****************************************************************
  ListaCorreos: any[] = [];
  ListaDirecciones: any[] = [];
  ListaTelefonos: any[] = [];
  ListaPersonaGestorServicio: any[] = [];

  BuscarInfAdicional(tipo: number) {
    let filtro: GestionarPropio = {
      tipo: tipo,
      identificacion: (this.PersonaInf!.per_identificacion == ''
        ? '0'
        : this.PersonaInf!.per_identificacion)!,
      servicio: (this.AsignacionInf!.pgs_id == 0
      ? 0
      : this.AsignacionInf!.pgs_id)!,
    };
    this.api
      .GetGestionarFracionadoFiltro(filtro)
      .pipe(
        map((tracks) => {
          const datos = tracks['data'];
          if (!datos || datos.length == 0) {
            this.alerta.NoExistenDatos();
            if (tipo == 5) {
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
            if (tipo == 5) {
              this.ListaGestionesAnt = datos;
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

  // ****************************************** METODOS PARA LLAMAR TELEFONOS Y CORREOS *****************************************************************
  get telefonosFormArray(): FormArray {
    return this.GestionLlamadaForms.get('telefonos') as FormArray;
  }

  get correosFormArray(): FormArray {
    return this.GestionLlamadaForms.get('correos') as FormArray;
  }

  get telefonos(): FormArray {
    return this.GestionLlamadaForms.get('telefonos') as FormArray;
  }

  get correos(): FormArray {
    return this.GestionLlamadaForms.get('correos') as FormArray;
  }

  CambiarPestana(pestana: string) {
    this.PestanaActiva = pestana;
    this.ResetSeleccionados();
  }
  
  ResetSeleccionados() {
    if(this.PestanaActiva==='telefonos')
      {
        this.correosFormArray.controls.forEach(control => {
          control.get('seleccionado')?.setValue(false);
        });
      }
    this.telefonosFormArray.controls.forEach(control => {
      control.get('seleccionado')?.setValue(false);
    });
  }

  ObtenerSeleccionadosC() {
    this.Resultado = this.ListaTelefonosObj.filter((_, i) => this.telefonosFormArray.at(i).value.seleccionado).map(t => t.telf_numero).join(', ');
    this.Resultado2 = this.ListaCorreosObj.filter((_, i) => this.correosFormArray.at(i).value.seleccionado).map(c => c.cor_mail).join(', ');
    this.GestionLlamadaForms.get('gest_llam_contactos')?.patchValue(this.Resultado);
    this.GestionLlamadaForms.get('gest_llam_correos')?.patchValue(this.Resultado2);
  }

  CargarDatosPersona(per_id: number) {
    this.loading = true;
    forkJoin({
      telefonos: this.api.GetTelefonoFracionadoFiltro(per_id.toString(),6),
      correos: this.api.GetCorreoFracionadoFiltro(per_id.toString(),7),
    })
    .pipe(
      catchError(error => {
        this.alerta.ErrorAlRecuperarElementos();
        return of({ telefonos: [], correos: [], gestiones: [] });
      })
    )
    .subscribe(({ telefonos, correos}) => {
      this.ListaTelefonosObj = telefonos['data'];
      this.ListaCorreosObj = correos['data'];
      this.telefonosFormArray.clear();
      this.ListaTelefonosObj.forEach(() => 
          this.telefonosFormArray.push(
          new FormGroup({ seleccionado: new FormControl(false) })
        )
      );
      this.correosFormArray.clear();
      this.ListaCorreosObj.forEach(() => 
        this.correosFormArray.push(
          new FormGroup({ seleccionado: new FormControl(false) })
        )
      );
  
      this.loading = false;

    });
  }

  cambiarPestana(pestana: string) {
    this.pestanaActiva = pestana;
    this.resetSeleccionados();
  }

  get telefonosFormArray2(): FormArray {
    return this.ContratoForms.get('telefonos2') as FormArray;
  }

  get correosFormArray2(): FormArray {
    return this.ContratoForms.get('correos2') as FormArray;
  }

  obtenerSeleccionadosC() {
    this.Resultado = this.ListaTelefonos.filter((_, i) => this.telefonosFormArray2.at(i).value.seleccionado).map(t => t.telf_numero).join(', ');
    this.Resultado2 = this.ListaCorreos.filter((_, i) => this.correosFormArray2.at(i).value.seleccionado).map(c => c.cor_mail).join(', ');
    this.ContratoForms.get('cont_contactos')?.patchValue(this.Resultado);
    this.ContratoForms.get('cont_correos')?.patchValue(this.Resultado2);
    this.ContratoForms.get('cont_gestorquegenera')?.patchValue(Number(this.Usuario.ges_id));
    //this.ContratoForms.get('cont_gestorquegenera')?.patchValue(Number(this.Usuario.ges_id));

    console.log('Formulario actual:', this.ContratoForms.value);
  }

  CargarDatosPersonaContrato(per_id: number) {
    this.loading = true;
    forkJoin({
      telefonos2: this.api.GetTelefonoFracionadoFiltro( per_id.toString(), 6),
      correos2: this.api.GetCorreoFracionadoFiltro( per_id.toString(), 7),
    })
    .pipe(
      catchError(error => {
        this.alerta.ErrorAlRecuperarElementos();
        return of({ telefonos2: [], correos2: [], gestiones2: [] });
      })
    )
    .subscribe(({ telefonos2, correos2 }) => {
      this.ListaTelefonos = telefonos2['data'];
      this.ListaCorreos = correos2['data'];
      this.telefonosFormArray2.clear();
      this.ListaTelefonos.forEach(() => 
      this.telefonosFormArray2.push(
        new FormGroup({ seleccionado: new FormControl(false) })
      )
    );
    this.correosFormArray2.clear();
    this.ListaCorreos.forEach(() => 
      this.correosFormArray2.push(
        new FormGroup({ seleccionado: new FormControl(false) })
      )
    );
  
    this.loading = false;
    });
  }

  get telefonos2(): FormArray {
    return this.ContratoForms.get('telefonos2') as FormArray;
  }

  get correos2(): FormArray {
    return this.ContratoForms.get('correos2') as FormArray;
  }

  resetSeleccionados() {
    if(this.pestanaActiva === 'telefonos2')
    {
      this.correosFormArray2.controls.forEach(control => {
        control.get('seleccionado')?.setValue(false);
      });
    }

    this.telefonosFormArray2.controls.forEach(control => {
      control.get('seleccionado')?.setValue(false);
    });
  }

  // ****************************************** LLAMADA A METODOS PARA LA GESTION *****************************************************************
  CamposVisuales = new FormControl<number>(0);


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

    datos.per_id = Number(datos.per_id);
    datos.corr_tip_id = Number(datos.corr_tip_id);
    datos.cor_predeterminado = datos.cor_predeterminado.toString() === 'true' ? '1' : '0';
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
      document.getElementById('ModalAgregarDireccion')
    )).classList.add('modal--show');
  }

  CerrarModalAgregarDirecciones() {
    (<HTMLElement>(
      document.getElementById('ModalAgregarDireccion')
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

  CargarElementoAgregarDirecciones(datos: any, num: number) {
    this.DireccionesForms.patchValue({
      dir_id: datos.dir_id,
      per_id: datos.per_id,
      dir_tip_id: datos.dir_tip_id,
      dir_completa: datos.dir_completa,
      dir_calle_principal: datos.dir_calle_principal,
      dir_calle_secundaria: datos.dir_calle_secundaria,
      dir_referencia: datos.dir_referencia,
      pais_id: datos.pais_id,
      pro_id: datos.pro_id,
      cant_id: datos.cant_id,
      parr_id: datos.parr_id,
      dir_observacion: datos.dir_observacion,
      dir_fecha_up: this.fechas.fechaFormato(datos.dir_fecha_up),
      dir_esactivo: datos.dir_esactivo === '1' ? true : false,
      dir_origendatos: datos.dir_origendatos,
    });
    if (num != 1) {
      this.ListarProvincia(datos.pro_id);
      this.ListarCanton(datos.cant_id);
      this.ListarParroquia(datos.parr_id);
    }
      this.ListarPais();
      this.ListarTipoDirecciones();
      this.AbrirModalAgregarDirecciones(num);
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
    per_id: new FormControl(0, Validators.required),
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
      per_id: 0,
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
    { id: 1, name: 'MOVISTAR', value: '1' },
    { id: 2, name: 'CLARO', value: '2' },
    { id: 3, name: 'CNT', value: '3' },
    { id: 4, name: 'TUENTI', value: '4' },
    { id: 5, name: 'OTRO', value: '5' },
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
    datos.telf_esactivo = datos.telf_esactivo.toString() === 'true' ? '1' : '0';
    datos.telf_predeterminado = datos.telf_predeterminado.toString() === 'true' ? '1' : '0';
    if (this.TituloFormularioAgregarTelefonos === 'Editar') {
      datos.telf_origendatos =
      datos.telf_origendatos +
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
              this.BuscarInfAdicional(4);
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
      datos.telf_origendatos =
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
              this.BuscarInfAdicional(4);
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

    this.TelefonosForms.patchValue({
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
          this.BuscarInfAdicional(4);
          this.alerta.RegistroEliminado();
        });
      }
    });
  }

  // ****************************************** MODAL GESTIONES ANTERIORES *****************************************************************
  ListaGestionesAnt: any[] = [];
  AbrirModalGestionesAnteriores() {
    this.BuscarInfAdicional(5);
    (<HTMLElement>(
      document.getElementById('ModalGestionesAnteriores')
    )).classList.add('modal--show');
  }

  CerrarModalGestionesAnteriores () {
    this.ListaGestionesAnt = [];
    (<HTMLElement>(
      document.getElementById('ModalGestionesAnteriores')
    )).classList.remove('modal--show');
    // this.ResetGestionForms();
  }

  // ****************************************** MODAL GESTION RECIENTE *****************************************************************
  //ListaGestionesRec: any[] = [];
  AbrirModalGestionReciente() {
    //this.BuscarInfAdicional(6);
    (<HTMLElement>(
      document.getElementById('ModalGestionReciente')
    )).classList.add('modal--show');
  }

  CerrarModalGestionReciente () {
    //this.ListaGestionesRec = [];
    (<HTMLElement>(
      document.getElementById('ModalGestionReciente')
    )).classList.remove('modal--show');
    this.ResetGestionLlamadaFormsModal();
  }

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
    this.ResetGestionLlamadaForms();
    this.ResetGestionLlamadaFormsModal();
    this.ResetInformacionForms();
    //this.ResetNotificacionForms();
    /************ variables de Contenido ********** */
    this.loading = false;
    // this.itemBusqueda.patchValue('');
    // this.txtBusqueda.patchValue('');

    this.TituloFormulario = '';
    this.Persona = '';
    this.ListaCalificacion = []
    this.ListaEstado = [];
    this.PersonaInf = null;
    this.AsignacionInf = null;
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
          return elemento.identificacion.includes(nombre.toUpperCase());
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
          return elemento.nombres_per.includes(nombre.toUpperCase());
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
