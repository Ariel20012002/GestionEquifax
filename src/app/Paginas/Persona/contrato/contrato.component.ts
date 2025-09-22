import { Component, OnInit } from '@angular/core';
import { FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { catchError, forkJoin, map, min, of } from 'rxjs';
import { Alertas } from 'src/app/Control/Alerts';
import { Fechas } from 'src/app/Control/Fechas';
import { TipoDeTexto } from 'src/app/Control/TipoDeTexto';
import { ApiService } from 'src/app/service/api.service';
import { ResultadoGestorI, ResultadoMenuI, ResultadoPermisosI, ResultadoServicioI } from 'src/app/Modelos/login.interface';
import {
  ContratoI,
  CorreoI,
  GestorI,
  PersonaI,
  TelefonoI,
  DireccionI,
  GestionLlamadasI,
  Tipo_LeadI,
  FiltroAsignacionesGestoresContratos,
  Persona_Gestor_ServicioI,
  ContratoPropio,
  Tipo_TelefonoI,
  Tipo_DireccionI,
  Tipo_CorreoI,
  InformacionSRII,
  ContratoEditarPropio,
  CalificadorI,
  Producto_ServicioI,
  Cliente_ContratoI,
  CabeceraDocumentos,
} from 'src/app/Modelos/response.interface';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-contrato',
  templateUrl: './contrato.component.html',
  styleUrl: './contrato.component.css'
})

export class ContratoComponent implements OnInit {
  constructor(
    private api: ApiService,
    private alerta: Alertas,
    public Fechas: Fechas,
    private route: ActivatedRoute,
    public validar: TipoDeTexto,
    private router: Router
  ) { }

  ngOnInit(): void {
    let per = this.route.snapshot.paramMap.get('per');
    let serv = this.route.snapshot.paramMap.get('serv');
    let ges = this.route.snapshot.paramMap.get('ges');
    let idges = this.route.snapshot.paramMap.get('idges');
    let ultges = this.route.snapshot.paramMap.get('ultges');
    let pnumerico = this.route.snapshot.paramMap.get('pnumerico');

    this.ListarPersonas()
    this.ListarTipoLead();
    this.ListarGestores();

    this.ContratoForms.get('tplea_id')?.valueChanges.subscribe((valor) => {

      const tipo = this.ListaTiposLead.find(t => t.tplea_id == valor);
      const esOficina = tipo?.tplea_descripcion?.toUpperCase() === 'OFICINA';

      this.OcultarReferido = !tipo || esOficina;

      if (esOficina) {
        // guarda y limpia
        this.ultimoReferido = this.ContratoForms.get('cont_referido')?.value ?? null;
        this.ContratoForms.patchValue({ cont_referido: '' }, { emitEvent: false });
        this.ContratoForms.get('cont_referido')?.markAsPristine();
        this.ContratoForms.get('cont_referido')?.markAsUntouched();
      } else {
        // si quieres restaurar el último valor al salir de OFICINA, descomenta:
        // if (this.ultimoReferido !== null) {
        //   this.ContratoForms.patchValue({ cont_referido: this.ultimoReferido }, { emitEvent: false });
        // }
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

    if(pnumerico && per && serv && ges && ultges) {
      this.TituloFormulario = 'Editar';
      let varin = {
        identificacion: per,
        serv_id: Number(serv),
        //per_id_ultima_gestion: Number(ultges)
        cont_id: Number(pnumerico)
      };
      //this.BuscarInfPersona(varin, 0);
      this.BuscarInfPersonaEditarCorregir(varin, 0);

      if (pnumerico != '0') {
        let filtro: ContratoEditarPropio = {
          identificacion: '0',
          servicio: 0,
          contrato: Number(pnumerico),
          tipo: 10,
        }

        this.api
          .GetContratoEditarCorreccionFracionadoFiltro(filtro)
          .pipe(
            map((tracks) => {
              let datos = tracks['data'];
              console.log(JSON.stringify(datos, null, 2));
              this.CargarElementoEditar(datos, 2);
            }),
            catchError((error) => {
              this.loading = false;
              this.alerta.ErrorAlRecuperarElementos();
              throw new Error(error);
            })
          )
        .subscribe();        
      }
    } else if(pnumerico && per && serv && ges) {
      this.TituloFormulario = 'Editar';
      let varin = {
        identificacion: per,
        serv_id: Number(serv),
        //per_id_ultima_gestion: Number(ultges)
        cont_id: Number(pnumerico)
      };
      //this.BuscarInfPersona(varin, 0);
      this.BuscarInfPersonaEditarCorregir(varin, 0);

      if (pnumerico != '0') {
        let filtro: ContratoEditarPropio = {
          identificacion: '0',
          servicio: 0,
          contrato: Number(pnumerico),
          tipo: 10,
        }

        this.api
          .GetContratoEditarCorreccionFracionadoFiltro(filtro)
          .pipe(
            map((tracks) => {
              let datos = tracks['data'];
              console.log(JSON.stringify(datos, null, 2));
              this.CargarElementoEditar(datos, 2);
            }),
            catchError((error) => {
              this.loading = false;
              this.alerta.ErrorAlRecuperarElementos();
              throw new Error(error);
            })
          )
        .subscribe();        
      }
    } 
    
    if (per && serv && ges && ultges) {
      this.TituloFormulario = 'Generar';
      this.ContratoForms.get('cont_gestorquegenera')?.patchValue(Number(ges));
      this.ContratoForms.get('cont_idgestion')?.patchValue(Number(ultges));

      let varin = {
        identificacion: per,
        //gestion: Number(ultges)
        serv_id: Number(serv),
        per_id_ultima_gestion: Number(ultges)
      };
      this.BuscarInfPersona(varin, 0);
    } 
    else {
      this.TituloFormulario = '';
      this.ListarElementos(1);
    }

  }

  PaginaEstilo: string = '';
  Animacion() { }

  ServicioGestor: any[] = [];
  TodasServicios: number[] = [];
  ListaGestor: GestorI[] = [];
  ListaContrato: any[] = [];
  ListaPersonas: PersonaI[] = [];
  ListaTiposLead: Tipo_LeadI[] = [];
  ListaTelefonos: TelefonoI[] = [];
  ListaDirecciones: DireccionI[] = [];
  ListaCorreos: CorreoI[] = [];
  permisos: ResultadoPermisosI = JSON.parse(localStorage.getItem('usuario')!);
  Usuario: ResultadoGestorI = this.permisos.gestor;
  Servicio: ResultadoServicioI[] = this.permisos.servicio;
  MenuAcceso: ResultadoMenuI[] = this.permisos.menu;
  PaginaActual: ResultadoMenuI = this.MenuAcceso.find((elemento) => {
    return elemento.men_url === 'contrato';
  }) as ResultadoMenuI;
  Rol: string = this.Usuario.ges_rol;
  private ultimoReferido: string | null = null;

  ConstanteFraccion: number = Number(this.Usuario.usr_fraccion_datos);
  RangoDatos: number = Number(this.Usuario.usr_rango_datos);
  LecturaEscritura: number = Number(this.PaginaActual.men_lectura);

  PaginaNombre: string = this.PaginaActual.men_descripcion;
  loading: boolean = false;
  OcultarReferido: boolean = false;

  MostrarContactos: boolean = false;
  PestanaActiva: string = 'telefonos';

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

  // ****************************************** CONTROLES DE BUSQUEDA *****************************************************************
  ParametrosDeBusqueda: Array<string> = [
    '',
    'Identificacion',
    'Nombre',
    'Nombre Incompleto',
    'Estado',
  ];

  ParametrosEstado: any[] = [
    { name: 'Activo', value: 1 },
    { name: 'Inactivo', value: 0 },
    // { name: 'Eliminados', value: 3 },
  ];

  itemBusqueda = new FormControl('', [Validators.required]);
  txtBusqueda = new FormControl('', [Validators.required]);

  GetBusquedaPor(item: string) {
    this.itemBusqueda.patchValue(item);
    this.txtBusqueda.patchValue('');
    const inputElement = document.getElementById(
      'txtValorBusqueda'
    ) as HTMLInputElement;

    if (item.length > 0 && inputElement != null) {
      inputElement.focus();
    }
  }

  ConvertirMayusculas() {
    this.txtBusqueda.patchValue(
      this.txtBusqueda.value!.toUpperCase()
    );
  }

  // ****************************************** CONTROLES *****************************************************************
  BuscarForms = new FormGroup({
    identificacion: new FormControl('', Validators.required),
    nombres_persona: new FormControl('', Validators.required),
    gestor: new FormControl(0, Validators.required),
  });

  ResetBuscarForms() {
    this.BuscarForms.reset({
      identificacion: '',
      nombres_persona: '',
      gestor: 0
    });
  }

  Generar(datos: any) {
    this.router.navigate([
      '/clientecontrato',
      datos.cont_id,
      datos.cont_gestorquegenera
    ]);
  }

  VisualizarCG(datos: any) {
    console.log(datos.cont_id);
    this.router.navigate([
      '/clientecontrato',
      datos.cont_id,
      datos.per_id,
      datos.cont_gestorquegenera
    ]);
  }

  /*
  ConsultarSeguimiento(datos: any) {
    this.router.navigate([
      '/contrato',
      datos.cont_id,
      datos.cont_gestorquegenera
    ]);
  }
  */

  // ****************************************** LISTAR ELEMENTOS *****************************************************************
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

    let filtro: FiltroAsignacionesGestoresContratos = {
      identificacion: (datos.identificacion == ''
        ? '0'
        : datos.identificacion)!,
      nombres_persona: (datos.nombres_persona == ''
        ? '0'
        : datos.nombres_persona)!,
      // cartera: [7,10],
      gestor: datos.gestor!,
      tipo: 0,
    }
    this.loading = true;
    this.ListaContrato = [];
    this.api
      .GetContratosGestorFiltro(filtro)
      .pipe(
        map((tracks) => {
          this.ListaContrato = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this.ListaContrato.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
            this.ContadorDatosGeneral = 0;
            this.ContadorDatos = 0;
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this.ListaContrato.length;
            this.FraccionarValores(this.ListaContrato, this.ConstanteFraccion);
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

  ListarTipoLead(tplea_idSeleccionado?: number) {
    this.ListaTiposLead = [];
    this.api
      .GetTipo_LeadFracionado(0, 0)
      .pipe(
        map((tracks) => {
          this.ListaTiposLead = tracks['data'];

          const idActual = tplea_idSeleccionado ?? this.ContratoForms.get('tplea_id')?.value;
          const tipo = this.ListaTiposLead.find(t => t.tplea_id == idActual);
          const esOficina = tipo?.tplea_descripcion?.toUpperCase() === 'OFICINA';
          this.OcultarReferido = !tipo || esOficina;
          if (esOficina) {
            this.ultimoReferido = this.ContratoForms.get('cont_referido')?.value ?? null;
            this.ContratoForms.patchValue({ cont_referido: '' }, { emitEvent: false });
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

  ListarPersonas() {
    this.ListaPersonas = [];
    this.api
      .GetPersonaFracionado(this.FraccionDatos, this.RangoDatos)
      .pipe(
        map((tracks) => {
          this.ListaPersonas = tracks['data'];
          if (this.ListaPersonas.length === 0) {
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

  ListaGestores: GestorI[] = [];
  ListarGestoresObj() {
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

  ListarGestores() {
    this.ListaGestor = [];
    this.api
      .GetGestoresFracionado2(this.FraccionDatos, this.RangoDatos)
      .pipe(
        map((tracks) => {
          this.ListaGestor = tracks['data'];
          if (this.ListaGestor.length === 0) {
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

  resultado: string = '';
  resultado2: string = '';
  pestanaActiva: string = 'telefonos';

  FormaPago: any[] = [
    { id: 1, name: 'EFECTIVO', value: '1' },
    { id: 2, name: 'TARJETA DE CRÉDITO', value: '2' },
    { id: 3, name: 'DEBITO BANCARIO', value: '3' },
    { id: 4, name: 'RECAUDADORA', value: '4' },
    { id: 5, name: 'TRANSFERENCIA', value: '5' },
    { id: 6, name: 'CHEQUE', value: '6' },
    { id: 7, name: 'PAGO EN LINEA', value: '7' },
    { id: 8, name: 'OTRO', value: '8' }
  ];

  TipoPlan: any[] = [
    { id: 0, name: 'NINGUNO', value: 'NINGUNO' },
    { id: 1, name: 'MENSUAL', value: 'MENSUAL' },
    { id: 2, name: 'PREPAGO', value: 'PREPAGO' },
    { id: 3, name: 'POSTPAGO', value: 'POSTPAGO' },
    { id: 4, name: 'ONETIME', value: 'ONETIME' },
  ];

  /************************************** AGREGAR ELEMENTO  ******************************************************** */
  TituloFormulario = '';
  Persona: string = '';

  ContratoForms = new FormGroup({
    cont_id: new FormControl(0, Validators.required),
    per_id: new FormControl(0, Validators.required),
    tplea_id: new FormControl<number|null>(null, Validators.required),
    cont_contactos: new FormControl('', Validators.required),
    cont_correos: new FormControl('', Validators.required),
    cont_direccion: new FormControl('', Validators.required),
    serv_id: new FormControl(0, Validators.required),
    calif_id: new FormControl(0, Validators.required),
    //sco_id: new FormControl(0, Validators.required),
    prodserv_id: new FormControl(0, Validators.required),
    planserv_id: new FormControl(0, Validators.required),
    cont_actividadcomercial: new FormControl(''),
    cont_formapago: new FormControl('', Validators.required),
    cont_gestorquegenera: new FormControl(0, Validators.required),
    cont_precio: new FormControl('', Validators.required),
    cont_consultas: new FormControl('', Validators.required),
    cont_tipo_plan: new FormControl('', Validators.required),
    cont_razonsocial: new FormControl('', Validators.required),
    cont_referencia: new FormControl(''),
    cont_ruc: new FormControl('', Validators.required),
    cont_referido: new FormControl(''),
    cont_idgestion: new FormControl(0, Validators.required),
    cont_fecha_act: new FormControl(this.Fechas.fecha()),
    cont_fecha_desact: new FormControl(this.Fechas.fecha()),
    cont_fecha_in: new FormControl(this.Fechas.fecha()),
    cont_fecha_mod: new FormControl(this.Fechas.fecha()),
    cont_esactivo: new FormControl(true),
    cont_dardebaja: new FormControl(false),
    correos: new FormArray([]),
    telefonos: new FormArray([])
  });

  ResetContratoForms() {
    this.ContratoForms.reset({
      cont_id: 0,
      per_id: 0,
      tplea_id: null,
      cont_contactos: '',
      cont_correos: '',
      cont_direccion: '',
      serv_id: 0,
      calif_id: 0,
      //sco_id: 0,
      prodserv_id: 0,
      planserv_id: 0,
      cont_actividadcomercial: '',
      cont_formapago: '',
      cont_gestorquegenera: 0,
      cont_precio: '',
      cont_consultas: '',
      cont_tipo_plan: '',
      cont_razonsocial: '',
      cont_referencia: '',
      cont_ruc: '',
      cont_referido: '',
      cont_idgestion: 0,
      cont_fecha_act: this.Fechas.fecha(),
      cont_fecha_desact: this.Fechas.fecha(),
      cont_fecha_in: this.Fechas.fecha(),
      cont_fecha_mod: this.Fechas.fecha(),
      cont_esactivo: true,
      cont_dardebaja: false,
      correos: [],
      telefonos: []
    });
  }

  ContratoFormsObj = new FormGroup({
    cont_id: new FormControl(0, Validators.required),
    cont_contactos: new FormControl(''),
    cont_correos: new FormControl(''),
    cont_direccion: new FormControl(''),
  });

  ResetContratoFormsObj() {
    this.ContratoFormsObj.reset({
      cont_id: 0,
      cont_contactos: '',
      cont_correos: '',
      cont_direccion: ''
    });
  }

  ActDesControles(num: number) {
    if (num === 0) { //inactivos
      this.ContratoForms.get('cont_id')?.disable();
      this.ContratoForms.get('per_id')?.disable();
      this.ContratoForms.get('tplea_id')?.disable();
      this.ContratoForms.get('cont_contactos')?.disable();
      this.ContratoForms.get('cont_correos')?.disable();
      this.ContratoForms.get('cont_direccion')?.disable();
      this.ContratoForms.get('serv_id')?.disable();
      this.ContratoForms.get('prodserv_id')?.disable();
      this.ContratoForms.get('planserv_id')?.disable();
      this.ContratoForms.get('calif_id')?.disable();
      //this.ContratoForms.get('sco_id')?.disable();
      this.ContratoForms.get('cont_actividadcomercial')?.disable();
      this.ContratoForms.get('cont_formapago')?.disable();
      this.ContratoForms.get('cont_gestorquegenera')?.disable();
      this.ContratoForms.get('cont_razonsocial')?.disable();
      this.ContratoForms.get('cont_referencia')?.disable();
      this.ContratoForms.get('cont_ruc')?.disable();
      this.ContratoForms.get('cont_precio')?.disable();
      this.ContratoForms.get('cont_consultas')?.disable();
      this.ContratoForms.get('cont_tipo_plan')?.disable();
      this.ContratoForms.get('cont_referido')?.disable();
      this.ContratoForms.get('cont_idgestion')?.disable();
      this.ContratoForms.get('cont_fecha_act')?.disable();
      this.ContratoForms.get('cont_fecha_desact')?.disable();
      this.ContratoForms.get('cont_fecha_in')?.disable();
      this.ContratoForms.get('cont_fecha_mod')?.disable();
      this.ContratoForms.get('cont_esactivo')?.disable();
      this.ContratoForms.get('cont_dardebaja')?.disable();
      this.ContratoFormsObj.get('cont_id')?.disable();
      this.ContratoFormsObj.get('cont_contactos')?.disable();
      this.ContratoFormsObj.get('cont_correos')?.disable();
      this.ContratoFormsObj.get('cont_direccion')?.disable();
    }

    if (num === 1) { //activos
      this.ContratoForms.get('cont_id')?.enable();
      this.ContratoForms.get('per_id')?.enable();
      this.ContratoForms.get('tplea_id')?.enable();
      this.ContratoForms.get('cont_contactos')?.enable();
      this.ContratoForms.get('cont_correos')?.enable();
      this.ContratoForms.get('cont_direccion')?.enable();
      this.ContratoForms.get('serv_id')?.enable();
      this.ContratoForms.get('prodserv_id')?.enable();
      this.ContratoForms.get('planserv_id')?.enable();
      this.ContratoForms.get('calif_id')?.enable();
      //this.ContratoForms.get('sco_id')?.enable();
      this.ContratoForms.get('cont_actividadcomercial')?.enable();
      this.ContratoForms.get('cont_formapago')?.enable();
      this.ContratoForms.get('cont_gestorquegenera')?.enable();
      this.ContratoForms.get('cont_precio')?.enable();
      this.ContratoForms.get('cont_consultas')?.enable();
      this.ContratoForms.get('cont_tipo_plan')?.enable();
      this.ContratoForms.get('cont_razonsocial')?.enable();
      this.ContratoForms.get('cont_referido')?.enable();
      this.ContratoForms.get('cont_referencia')?.enable();
      this.ContratoForms.get('cont_ruc')?.enable();
      this.ContratoForms.get('cont_precio')?.enable();
      this.ContratoForms.get('cont_idgestion')?.enable();
      this.ContratoForms.get('cont_fecha_act')?.enable();
      this.ContratoForms.get('cont_fecha_desact')?.enable();
      this.ContratoForms.get('cont_fecha_in')?.enable();
      this.ContratoForms.get('cont_fecha_mod')?.enable();
      this.ContratoForms.get('cont_esactivo')?.enable();
      this.ContratoForms.get('cont_dardebaja')?.enable();
    }

    if (num === 2) { //edicion
      this.ContratoForms.get('per_id')?.enable();
      this.ContratoForms.get('tplea_id')?.enable();
      this.ContratoForms.get('cont_contactos')?.enable();
      this.ContratoForms.get('cont_correos')?.enable();
      this.ContratoForms.get('cont_direccion')?.enable();
      this.ContratoForms.get('cont_referido')?.enable();
      this.ContratoForms.get('serv_id')?.enable();
      this.ContratoForms.get('prodserv_id')?.enable();
      this.ContratoForms.get('planserv_id')?.enable();
      this.ContratoForms.get('calif_id')?.enable();
      //this.ContratoForms.get('sco_id')?.enable();
      this.ContratoForms.get('cont_actividadcomercial')?.enable();
      this.ContratoForms.get('cont_formapago')?.enable();
      this.ContratoForms.get('cont_gestorquegenera')?.enable();
      this.ContratoForms.get('cont_precio')?.enable();
      this.ContratoForms.get('cont_consultas')?.enable();
      this.ContratoForms.get('cont_tipo_plan')?.enable();
      this.ContratoForms.get('cont_ruc')?.enable();
      this.ContratoForms.get('cont_precio')?.enable();
      this.ContratoForms.get('cont_esactivo')?.enable();
      this.ContratoForms.get('cont_dardebaja')?.enable();
    }
  }

  AgregarEditarElemento(num: number) {
    if (num === 1) {
      this.ActDesControles(0);
      this.TituloFormulario = 'Generar';
      this.ActDesControles(2);
    }
    if (num === 2) {
      this.ActDesControles(0);
      this.TituloFormulario = 'Editar';
      this.ActDesControles(2);

    }
    if (num === 3) {
      this.TituloFormulario = 'Visualizar';
      this.ActDesControles(0);
    }
  }

  CerrarAgregarEditarElemento() {
    let per = this.route.snapshot.paramMap.get('per');
    let serv = this.route.snapshot.paramMap.get('serv');
    let ges = this.route.snapshot.paramMap.get('ges');
    let ultges = this.route.snapshot.paramMap.get('ultges');
    let pnumerico = this.route.snapshot.paramMap.get('pnumerico');

    if (pnumerico && per && serv && ges && ultges) { 
      this.router.navigate(['/inicio']);
    } else if (pnumerico && per && serv && ges) {
      this.router.navigate(['/contratos/contratosgenerados']);
    }  
    else if (per && serv && ges && ultges) {
      this.router.navigate(['/contratos/contratosporgenerar']);
    } 
    else {
      this.EncerarComponentes();
      this.ListarElementos(1);
    }
  }

  CerrarAgregarEditarElemento2() {
    this.router.navigate(['/contratos/contratosgenerados']);
    this.EncerarComponentes();
    this.ListarElementos(1);
  }

  GuardarObjeto(datos: any) {
    datos.per_id = Number(datos.per_id);
    datos.tplea_id = Number(datos.tplea_id);
    datos.serv_id = Number(datos.serv_id);
    datos.prodserv_id = Number(datos.prodserv_id);
    datos.planserv_id = Number(datos.planserv_id);
    datos.calif_id = Number(datos.calif_id);
    //datos.sco_id = Number(datos.sco_id);
    datos.cont_gestorquegenera = Number(datos.cont_gestorquegenera);
    datos.cont_formapago = Number(datos.cont_formapago);
    datos.cont_esactivo = datos.cont_esactivo.toString() === 'true' ? '1' : '0';
    datos.cont_dardebaja = datos.cont_dardebaja.toString() === 'true' ? '1' : '0';
    if (this.TituloFormulario === 'Editar') {
      this.api
        .PutContrato(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if (exito == 1) {
              datos.cont_id = Number(datos.cont_id);
              this.buscarInformacionContrato(datos.cont_id, 2);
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
            if (exito == 1) {
              const id = tracks['data'];
              this.buscarInformacionContrato(id.toString(), 2);
              this.ListarElementos(1);
              this.CerrarAgregarEditarElemento2();
              this.EncerarComponentes();
              this.TextoFiltro.patchValue('');
              this.alerta.RegistroAgregado();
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
    }
  }

  /************************************** EDITAR ELEMENTO  ******************************************************** */
  ActualizaEstado(elemento: ContratoI) {
    elemento.cont_esactivo = (
      elemento.cont_esactivo == '1' ? 0 : 1
    ).toString();
    this.api.PutContrato(elemento).subscribe((x) => this.ListarElementos(1));
  }

  EliminarElemento(elemento: ContratoI) {
    this.alerta.EliminarRegistroContrato().then((confirmado) => {
      if (confirmado) {
        elemento.cont_dardebaja = '1';
        this.api.PutContrato(elemento).subscribe((x) => {
          this.ListarElementos(1);
          this.alerta.ContratoEliminado();
        });
      }
    });
  }

  CargarElemento(datos: any, num: number) {
    console.log(datos);
    this.ContratoForms.patchValue({
      cont_id: datos.cont_id,
      per_id: datos.per_id,
      tplea_id: datos.tplea_id,
      cont_contactos: datos.cont_contactos,
      cont_correos: datos.cont_correos,
      cont_direccion: datos.cont_direccion,
      serv_id: datos.serv_id,
      prodserv_id: datos.prodserv_id,
      planserv_id: datos.planserv_id ?? 0,
      calif_id: datos.calif_id,
      //sco_id: datos.sco_id,
      cont_formapago: datos.cont_formapago,
      cont_gestorquegenera: datos.cont_gestorquegenera,
      cont_precio: datos.cont_precio,
      cont_consultas: datos.cont_consultas,
      cont_tipo_plan: datos.cont_tipo_plan ?? '',
      cont_referido: datos.cont_referido,
      cont_razonsocial: datos.cont_razonsocial,
      cont_actividadcomercial: datos.cont_actividadcomercial,
      cont_referencia: datos.cont_referencia,
      cont_ruc: datos.cont_ruc,
      cont_idgestion: datos.cont_idgestion,
      cont_fecha_act: this.Fechas.fechaFormato(datos.cont_fecha_act),
      cont_fecha_desact: this.Fechas.fechaFormato(datos.cont_fecha_desact),
      cont_fecha_in: this.Fechas.fechaFormato(datos.cont_fecha_in),
      cont_fecha_mod: this.Fechas.fechaFormato(datos.cont_fecha_mod),
      cont_esactivo: datos.cont_esactivo === '1' ? true : false,
      cont_dardebaja: datos.cont_dardebaja === '1' ? true : false,
    });

    this.ContratoFormsObj.patchValue({
      cont_id: datos.cont_id,
      cont_contactos: datos.cont_contactos,
      cont_correos: datos.cont_correos,
      cont_direccion: datos.cont_direccion
    });

    const servicioId = datos.serv_id ?? 0;
    this.ListarProducto(servicioId);
    const prodservId = datos.prodserv_id ?? 0;
    this.ListarPlan(prodservId);
    this.ListarTipoLead(datos.tplea_id);
    this.ListarCalificador();
    //this.ListarProductoServicio();
    this.AgregarEditarElemento(num);
  }

  CargarElementoEditar(datos: any, num: number) {
    console.log(datos);
    this.ContratoForms.patchValue({
      cont_id: datos.cont_id,
      per_id: datos.per_id,
      tplea_id: datos.tplea_id,
      cont_contactos: datos.cont_contactos,
      cont_correos: datos.cont_correos,
      cont_direccion: datos.cont_direccion,
      serv_id: datos.serv_id,
      prodserv_id: datos.prodserv_id,
      planserv_id: datos.planserv_id ?? 0,
      calif_id: datos.calif_id,
      //sco_id: datos.sco_id,
      cont_formapago: datos.cont_formapago,
      cont_gestorquegenera: datos.cont_gestorquegenera,
      cont_precio: datos.cont_precio,
      cont_consultas: datos.cont_consultas,
      cont_tipo_plan: datos.cont_tipo_plan ?? 'NINGUNO',
      cont_referido: datos.cont_referido,
      cont_razonsocial: datos.cont_razonsocial,
      cont_actividadcomercial: datos.cont_actividadcomercial,
      cont_referencia: datos.cont_referencia,
      cont_ruc: datos.cont_ruc,
      cont_idgestion: datos.cont_idgesstion,
      cont_fecha_act: this.Fechas.fechaFormato(datos.cont_fecha_act),
      cont_fecha_desact: this.Fechas.fechaFormato(datos.cont_fecha_desact),
      cont_fecha_in: this.Fechas.fechaFormato(datos.cont_fecha_in),
      cont_fecha_mod: this.Fechas.fechaFormato(datos.cont_fecha_mod),
      cont_esactivo: datos.cont_esactivo === '1' ? true : false,
      cont_dardebaja: datos.cont_dardebaja === '1' ? true : false,
    });

    this.ContratoFormsObj.patchValue({
      cont_id: datos.cont_id,
      cont_contactos: datos.cont_contactos,
      cont_correos: datos.cont_correos,
      cont_direccion: datos.cont_direccion
    });

    if (num != 1) {
    this.ListarTipoLead(datos.tplea_id);
    const servicioId = datos.serv_id ?? 0;
    this.ListarProducto(servicioId);
    this.ListarCalificador();
    //this.ListarProductoServicio();
    const prodservId = datos.prodserv_id ?? 0;
    this.ListarPlan(prodservId);
    }
    this.AgregarEditarElemento(num);
  }

  // ****************************************** INFORMACION DEL CLIENTE (PERSONA)  *****************************************************************
  PersonaInf: PersonaI | null = null;
  AsignacionInf!: Persona_Gestor_ServicioI | null;
  InformacionRUCInf!: InformacionSRII | null;
  GestionLlamadaInf!: GestionLlamadasI | null;
  ContratoInf!: ContratoI | null;
  ListaCorreosModal: any[] = [];
  ListaDireccionesModal: any[] = [];
  ListaTelefonosModal: any[] = [];

  InformacionForms = new FormGroup({
    tipo_servicio: new FormControl(''),
    servicio: new FormControl(''),
  });

  ResetInformacionForms() {
    this.InformacionForms.reset({
      tipo_servicio: '',
      servicio: '',
    });
  }

  TipoVistaInfPersona: number = 0;

  private setPestanaActivaPorDatos(): void {
    if ((this.ListaTelefonos?.length ?? 0) > 0) {
      this.PestanaActiva = 'telefonos';
    } else if ((this.ListaCorreos?.length ?? 0) > 0) {
      this.PestanaActiva = 'correos';
    } else if ((this.ListaDirecciones?.length ?? 0) > 0) {
      this.PestanaActiva = 'direcciones';
    } else {
      // Si no hay nada, déjala como está o pon una por defecto
      this.PestanaActiva = 'telefonos';
    }
  }

  BuscarInfPersona(dato: any, tipo: number) {
    const CargandoLoad = document.getElementById(
      'Cargando'
    ) as HTMLInputElement;
    CargandoLoad.classList.add('modal--show');
    this.TipoVistaInfPersona = tipo;
    this.TituloFormulario = 'Generar';
    this.ActDesControles(1);

    let filtro: ContratoPropio = {
      tipo: 0,
      identificacion: (dato.identificacion == '' ? '0' : dato.identificacion)!,
      servicio: dato.serv_id,
      gestion: dato.per_id_ultima_gestion
    };

    this.api
      .GetContratoContactoFracionadoFiltro(filtro)
      .pipe(
        map((tracks) => {
          const datos = tracks['data'];
          if (!datos) {
            this.alerta.NoExistenDatos();
            CargandoLoad.classList.remove('modal--show');
            return;
          }

          this.PersonaInf = datos.persona;
          this.InformacionRUCInf = datos.ruc;
          this.AsignacionInf = datos.asignacion;
          this.GestionLlamadaInf = datos.gestion;

          // Cargar listas antes del patchValue
          forkJoin({
            calificadores: this.api.GetCalificadorFracionado(0, 0),
            productos: this.api.GetProductoServicioFracionado(0, 0),
            scores: this.api.GetScoreFracionadoFiltro(datos.gestion.calif_id.toString(), 9),
            planes: this.api.GetPlanServicioFracionadoFiltro(datos.gestion.prodserv_id.toString(), 9),
          }).subscribe({
            //next: ({ calificadores, productos, scores, planes }) => {
            next: ({ calificadores, productos, planes }) => {
              this.ListaCalificador = calificadores.data;
              this.ListaProductos = productos.data.filter(
                (x: any) => x.serv_id == this.GestionLlamadaInf?.serv_id
              );
              //this.ListaScore = scores.data;
              this.ListaPlan = planes.data;

              // patchValue cuando ya están listas cargadas
              this.ContratoForms.patchValue({
                per_id: datos.persona.per_id,
                serv_id: datos.gestion.serv_id,
                calif_id: datos.gestion.calif_id,
                //sco_id: datos.gestion.sco_id,
                prodserv_id: datos.gestion.prodserv_id,
                planserv_id: datos.gestion.planserv_id ?? 0,
                cont_ruc: datos.persona.per_identificacion,
                cont_tipo_plan: datos.gestion.gest_tipoplan ?? '',
                cont_precio: datos.gestion.gest_precio_tarifa,
                cont_consultas: datos.gestion.gest_num_consultas,
                cont_razonsocial: datos.persona.per_nombrecompleto,
                cont_actividadcomercial: datos.ruc?.infosri_actividadeconomica ?? '',
              });

              this.InformacionForms.patchValue({
                tipo_servicio: datos.gestion.tipo_servicio,
                servicio: datos.gestion.servicio,
              });

              this.BuscarComplementos(filtro);
            },
            error: (err) => {
              this.alerta.ErrorAlRecuperarElementos();
              console.error(err);
            },
            complete: () => CargandoLoad.classList.remove('modal--show'),
          });
        }),
        catchError((error) => {
          CargandoLoad.classList.remove('modal--show');
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
    .subscribe();
  }

  BuscarInfPersonaEditarCorregir(dato: any, tipo: number) {
    const CargandoLoad = document.getElementById(
      'Cargando'
    ) as HTMLInputElement;
    CargandoLoad.classList.add('modal--show');
    this.TipoVistaInfPersona = tipo;
    this.TituloFormulario = 'Editar';
    this.ActDesControles(1);

    let filtro: ContratoEditarPropio = {
      tipo: 0,
      identificacion: (dato.identificacion == '' ? '0' : dato.identificacion),
      servicio: dato.serv_id,
      contrato: dato.cont_id
    };

    this.api
      .GetContratoEditarCorreccionFracionadoFiltro(filtro)
      .pipe(
        map((tracks) => {
          const datos = tracks['data'];
          if (!datos) {
            this.alerta.NoExistenDatos();
            CargandoLoad.classList.remove('modal--show');
            return;
          }

          this.PersonaInf = datos.persona;
          this.InformacionRUCInf = datos.ruc;
          this.AsignacionInf = datos.asignacion;
          this.ContratoInf = datos.contrato;

          // Cargar listas antes del patchValue
          forkJoin({
            calificadores: this.api.GetCalificadorFracionado(0, 0),
            //productos: this.api.GetProductoServicioFracionado(0, 0),
            //scores: this.api.GetScoreFracionadoFiltro(datos.contrato.calif_id.toString(), 9),
            productos: this.api.GetProductoServicioFracionadoFiltro(datos.contrato.serv_id.toString(), 9),
            planes: this.api.GetPlanServicioFracionadoFiltro(datos.contrato.prodserv_id.toString(), 9),
          }).subscribe({
            next: ({ calificadores, productos, planes }) => {
            //next: ({ calificadores, productos, scores, planes }) => {
              this.ListaCalificador = calificadores.data;
              this.ListaProductos = productos.data.filter(
                (x: any) => x.serv_id == this.ContratoInf?.serv_id
              );
              //this.ListaScore = scores.data;
              this.ListaPlan = planes.data;

              // patchValue cuando ya están listas cargadas
              this.ContratoForms.patchValue({
                cont_id: datos.contrato.cont_id,
                per_id: datos.persona.per_id,
                serv_id: datos.contrato.serv_id,
                calif_id: datos.contrato.calif_id,
                //sco_id: datos.contrato.sco_id,
                prodserv_id: datos.contrato.prodserv_id,
                planserv_id: datos.contrato.planserv_id ?? 0,
                cont_ruc: datos.persona.per_identificacion,
                cont_razonsocial: datos.persona.per_nombrecompleto,
                cont_actividadcomercial: datos.ruc?.infosri_actividadeconomica ?? '',
                cont_precio: datos.contrato.cont_precio,
                cont_tipo_plan: datos.contrato.cont_tipo_plan ?? '',
                cont_consultas: datos.contrato.cont_consultas
              });

              this.InformacionForms.patchValue({
                tipo_servicio: datos.contrato.tipo_servicio,
                servicio: datos.contrato.servicio,
              });

              this.BuscarComplementosEditar(filtro);
            },
            error: (err) => {
              this.alerta.ErrorAlRecuperarElementos();
              console.error(err);
            },
            complete: () => CargandoLoad.classList.remove('modal--show'),
          });
        }),
        catchError((error) => {
          CargandoLoad.classList.remove('modal--show');
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
    .subscribe();
  }

  BuscarInfPersonaEditar(dato: any, tipo: number) {
    const CargandoLoad = document.getElementById(
      'Cargando'
    ) as HTMLInputElement;
    CargandoLoad.classList.add('modal--show');

    this.TipoVistaInfPersona = tipo;
    this.TituloFormulario = 'Editar';
    this.ActDesControles(1);

    let filtro: ContratoEditarPropio = {
      tipo: 0,
      identificacion: (dato.identificacion == '' ? '0' : dato.identificacion),
      servicio: dato.serv_id,
      contrato: dato.cont_id
    };

    this.api
      .GetContratoEditarFracionadoFiltro(filtro)
      .pipe(
        map((tracks) => {
          const datos = tracks['data'];
          if (!datos) {
            this.alerta.NoExistenDatos();
            CargandoLoad.classList.remove('modal--show');
            return;
          }

          this.PersonaInf = datos.persona;
          this.InformacionRUCInf = datos.ruc;
          this.AsignacionInf = datos.asignacion;
          this.ContratoInf = datos.contrato;

          // Cargar listas antes del patchValue
          forkJoin({
            calificadores: this.api.GetCalificadorFracionado(0, 0),
            productos: this.api.GetProductoServicioFracionado(0, 0),
            //scores: this.api.GetScoreFracionadoFiltro(datos.contrato.calif_id.toString(), 9),
            planes: this.api.GetPlanServicioFracionadoFiltro(datos.contrato.prodserv_id.toString(), 9),
          }).subscribe({
            next: ({ calificadores, productos, planes }) => {
            //next: ({ calificadores, productos, scores, planes }) => {
              this.ListaCalificador = calificadores.data;
              this.ListaProductos = productos.data.filter(
                (x: any) => x.serv_id == this.ContratoInf?.serv_id
              );
              //this.ListaScore = scores.data;
              this.ListaPlan = planes.data;

              // patchValue cuando ya están listas cargadas
              this.ContratoForms.patchValue({
                cont_id: datos.contrato.cont_id,
                per_id: datos.persona.per_id,
                serv_id: datos.contrato.serv_id,
                calif_id: datos.contrato.calif_id,
                //sco_id: datos.contrato.sco_id,
                prodserv_id: datos.contrato.prodserv_id,
                planserv_id: datos.contrato.planserv_id ?? 0,
                cont_ruc: datos.persona.per_identificacion,
                cont_razonsocial: datos.persona.per_nombrecompleto,
                cont_actividadcomercial: datos.ruc?.infosri_actividadeconomica ?? '',
                cont_precio: datos.contrato.cont_precio,
                cont_tipo_plan: datos.contrato.cont_tipo_plan ?? '',
                cont_consultas: datos.contrato.cont_consultas
              });

              this.InformacionForms.patchValue({
                tipo_servicio: datos.contrato.tipo_servicio,
                servicio: datos.contrato.servicio,
              });

              this.BuscarComplementosEditar(filtro);
            },
            error: (err) => {
              this.alerta.ErrorAlRecuperarElementos();
              console.error(err);
            },
            complete: () => CargandoLoad.classList.remove('modal--show'),
          });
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
        .GetContratoContactoFracionadoFiltro(dato)
        .pipe(
        map((tracks) => {
          const datos = tracks['data'];
          if (!datos) {
            this.alerta.NoExistenDatos();
          } else {
            const contactos = this.ContratoForms.get('cont_contactos')?.value?.split(',').map((x: string) => x.trim()) || [];
            const correos = this.ContratoForms.get('cont_correos')?.value?.split(',').map((x: string) => x.trim()) || [];
            const direcciones = (this.ContratoForms.get('cont_direccion')?.value || '').split(',').map((x: string) => x.trim())
            .filter(x => x.length > 0);

            this.ListaCorreosModal = datos.correos.map((correo: any) => ({
              ...correo,
              selected: correos.includes(correo.cor_mail)
            }));

            this.ListaDireccionesModal = datos.direcciones.map((direccion: any) => ({
              ...direccion,
              // Compara contra el MISMO texto que guardas en cont_direccion
              selected: direcciones.includes(this.formatearDireccion(direccion))
            }));

            this.ListaTelefonosModal = datos.telefonos.map((telefono: any) => ({
              ...telefono,
              selected: contactos.includes(telefono.telf_numero)
            }));

            this.MostrarContactos =
              (this.ListaCorreos?.length ?? 0) > 0 ||
              (this.ListaTelefonos?.length ?? 0) > 0 ||
              (this.ListaDirecciones?.length ?? 0) > 0;

            this.setPestanaActivaPorDatos();
          }
        }),
        catchError((error) => {
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
    .subscribe();
  }

  BuscarComplementosEditar(dato: any) {
    (dato.tipo = 1),
      this.api
      .GetContratoEditarFracionadoFiltro(dato)
      .pipe(
        map((tracks) => {
          const datos = tracks['data'];
          if (!datos) {
            this.alerta.NoExistenDatos();
          } else {
            const contactos = this.ContratoForms.get('cont_contactos')?.value?.split(',').map((x: string) => x.trim()) || [];
            const correos = this.ContratoForms.get('cont_correos')?.value?.split(',').map((x: string) => x.trim()) || [];
            const direcciones = (this.ContratoForms.get('cont_direccion')?.value || '').split(',').map((x: string) => x.trim())
            .filter(x => x.length > 0);

            this.ListaCorreosModal = datos.correos.map((correo: any) => ({
              ...correo,
              selected: correos.includes(correo.cor_mail)
            }));

            this.ListaDireccionesModal = datos.direcciones.map((direccion: any) => ({
              ...direccion,
              // Compara contra el MISMO texto que guardas en cont_direccion
              selected: direcciones.includes(this.formatearDireccion(direccion))
            }))

            this.ListaTelefonosModal = datos.telefonos.map((telefono: any) => ({
              ...telefono,
              selected: contactos.includes(telefono.telf_numero)
            }));

            this.MostrarContactos =
              (this.ListaCorreos?.length ?? 0) > 0 ||
              (this.ListaTelefonos?.length ?? 0) > 0 ||
              (this.ListaDirecciones?.length ?? 0) > 0;

            this.setPestanaActivaPorDatos();
          }
        }),
        catchError((error) => {
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
    .subscribe();
  }

  BuscarInfAdicional(tipo: number) {
    let filtro: ContratoPropio = {
      tipo: tipo,
      identificacion: (this.PersonaInf!.per_identificacion == ''
        ? '0'
        : this.PersonaInf!.per_identificacion)!,
      servicio: (this.AsignacionInf!.pgs_id == 0
        ? 0
        : this.AsignacionInf!.pgs_id)!,
      gestion: (this.GestionLlamadaInf!.pgs_id == 0
        ? 0
        : this.GestionLlamadaInf!.pgs_id)!,
    };

    this.api
      .GetContratoContactoFracionadoFiltro(filtro)
      .pipe(
        map((tracks) => {
          const datos = tracks['data'] ?? [];
          if (!datos || datos.length == 0) {
            this.alerta.NoExistenDatos();
          } else {
            if (tipo == 2) {
              const seleccionadosAntes = this.ListaCorreosModal
                .filter(c => c.selected)
                .map(c => c.cor_id);

              this.ListaCorreosModal = datos.map((correo: any) => ({
                ...correo,
                selected: seleccionadosAntes.includes(correo.cor_id)
              }));
            }
            if (tipo == 3) {
              const seleccionadasAntes = this.ListaDireccionesModal
                .filter(d => d.selected)
                .map(d => d.dir_id);

              this.ListaDireccionesModal = datos.map((direccion: any) => ({
                ...direccion,
                selected: seleccionadasAntes.includes(direccion.dir_id)
              }));
            }
            if (tipo == 4) {
              const seleccionadosAntes = this.ListaTelefonosModal
                .filter(t => t.selected)
                .map(t => t.telf_id);

              this.ListaTelefonosModal = datos.map((telefono: any) => ({
                ...telefono,
                selected: seleccionadosAntes.includes(telefono.telf_id)
              }));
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

  BuscarInfAdicionalEditar(tipo: number) {
    let filtro: ContratoEditarPropio = {
      tipo: tipo,
      identificacion: (this.PersonaInf!.per_identificacion == ''
        ? '0'
        : this.PersonaInf!.per_identificacion)!,
      servicio: (this.AsignacionInf!.pgs_id == 0
        ? 0
        : this.AsignacionInf!.pgs_id)!,
      contrato: (this.ContratoInf!.cont_id == 0
        ? 0
        : this.ContratoInf!.cont_id)!,
    };

    this.api
      .GetContratoEditarFracionadoFiltro(filtro)
      .pipe(
        map((tracks) => {
          const datos = tracks['data'] ?? [];
          if (!datos || datos.length == 0) {
            this.alerta.NoExistenDatos();
          } else {
            if (tipo == 2) {
              const seleccionadosAntes = this.ListaCorreosModal
                .filter(c => c.selected)
                .map(c => c.cor_id);

              this.ListaCorreosModal = datos.map((correo: any) => ({
                ...correo,
                selected: seleccionadosAntes.includes(correo.cor_id)
              }));
            }
            if (tipo == 3) {
              const seleccionadasAntes = this.ListaDireccionesModal
                .filter(d => d.selected)
                .map(d => d.dir_id);

              this.ListaDireccionesModal = datos.map((direccion: any) => ({
                ...direccion,
                selected: seleccionadasAntes.includes(direccion.dir_id)
              }));
            }
            if (tipo == 4) {
              const seleccionadosAntes = this.ListaTelefonosModal
                .filter(t => t.selected)
                .map(t => t.telf_id);

              this.ListaTelefonosModal = datos.map((telefono: any) => ({
                ...telefono,
                selected: seleccionadosAntes.includes(telefono.telf_id)
              }));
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

  // ****************************************** METODOS PARA LLAMAR TELEFONOS, CORREOS y DIRECCION PARA CHECKS *****************************************************************
  ActualizarTelefonosSeleccionados() {
    const seleccionados = this.ListaTelefonosModal
      .filter(t => t.selected)
      .map(t => t.telf_numero);

    this.ContratoForms.get('cont_contactos')?.setValue(seleccionados.join(', '));
  }

  ActualizarCorreosSeleccionados() {
    const seleccionados = this.ListaCorreosModal
      .filter(c => c.selected)
      .map(c => c.cor_mail);

    this.ContratoForms.get('cont_correos')?.setValue(seleccionados.join(', '));
  }

  private formatearDireccion = (d: any) => {
    const partes = [d.pro_nombre, d.cant_nombre, d.parr_nombre, d.dir_completa]
      .filter(x => !!x && x.toString().trim().length > 0);
    return partes.join(' / ');
  };

  ActualizarDireccionesSeleccionados() {
    const seleccionados = this.ListaDireccionesModal.filter(d => d.selected);
    const textos = seleccionados.map(this.formatearDireccion);

    // Si quieres en una sola línea:
    const valor = textos.join(', ');
    // Si prefieres una por línea (usa <textarea>):
    // const valor = textos.join('\n');

    this.ContratoForms.patchValue({ cont_direccion: valor });
    this.ContratoForms.get('cont_direccion')?.markAsDirty();
  }

  // ****************************************** ENCERAR COMPONENTES *****************************************************************
  EncerarComponentes() {
    // this.UsuarioVista = null;
    this.ResetContratoForms();
    this.ResetContratoFormsObj();
    this.ListaTiposLead = [];
    this.ListaCalificador = [];
    //this.ListaScore = [];
    this.ListaProductos = [];
    this.ListaPlan = [];
    this.ResetInformacionForms();
    /************ variables de Contenido ********** */
    this.loading = false;
    // this.visible = false;
    // this.FraccionDatos = 0;
    // this.DatosBienInmueble = [];
    this.itemBusqueda.patchValue('');
    this.txtBusqueda.patchValue('');
    // this.buscarPersona.patchValue('');
    this.TituloFormulario = '';
    this.Persona = '';
    this.PersonaInf = null;
    this.AsignacionInf = null;
    this.InformacionRUCInf = null;
    this.GestionLlamadaInf = null;
    this.ListaCorreosModal = [];
    this.ListaDireccionesModal = [];
    this.ListaTelefonosModal = [];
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

    const ThNombreRazonSocial = document.getElementById(
      'ThNombreRazonSocial'
    ) as HTMLInputElement;

    const ThGCGenerado = document.getElementById(
      'ThGCGenerado'
    ) as HTMLInputElement;

    ThIdentificacion.style.color = '';
    ThNombreRazonSocial.style.color = '';
    ThGCGenerado.style.color = '';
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

    const ThNombreRazonSocial = document.getElementById(
      'ThNombreRazonSocial'
    ) as HTMLInputElement;

    const ThGCGenerado = document.getElementById(
      'ThGCGenerado'
    ) as HTMLInputElement;

    if (this.FirltroPor === 'Identificacion') {
      let nombre = this.TextoFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaContrato.filter((elemento) => {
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

    if (this.FirltroPor === 'Nombre / Razon Social') {
      let nombre = this.TextoFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaContrato.filter((elemento) => {
          return elemento.nombres_per.includes(nombre.toUpperCase());
        });
        this.FraccionarValores(resultado, this.ConstanteFraccion);
      }
      if (contador != 0) {
        ThNombreRazonSocial.style.color = 'red';
      } else {
        ThNombreRazonSocial.style.color = '';
      }
    }

    if (this.FirltroPor === 'Gestor Cont. Generado') {
      let nombre = this.TextoFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaContrato.filter((elemento) => {
          return elemento.gestor.includes(nombre.toUpperCase());
        });
        this.FraccionarValores(resultado, this.ConstanteFraccion);
      }
      if (contador != 0) {
        ThGCGenerado.style.color = 'red';
      } else {
        ThGCGenerado.style.color = '';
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
    const ThNombreRazonSocial = document.getElementById(
      'ThNombreRazonSocial'
    ) as HTMLInputElement;
    const ThGCGenerado = document.getElementById(
      'ThGCGenerado'
    ) as HTMLInputElement;
    ThIdentificacion.style.color = '';
    ThNombreRazonSocial.style.color = '';
    ThGCGenerado.style.color = '';
    inputElement.disabled = true;
    this.FirltroPor = '';
    this.TextoFiltro.patchValue('');
    this.FraccionarValores(
      this.DatosTemporalesBusqueda,
      this.ConstanteFraccion
    );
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
    cor_fecha_mod: new FormControl(this.Fechas.fecha()),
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
      cor_fecha_mod: this.Fechas.fecha(),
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
              //this.BuscarInfAdicional(2);
              this.MostrarContactos = true;
              this.BuscarComplementos({
                tipo: 1,
                identificacion: this.PersonaInf.per_identificacion,
                servicio: this.AsignacionInf.pgs_id
              });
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
      datos.cor_origendatos = 'Gestion_Equifax IN/' + this.Usuario.ges_nombres + ' ' + this.Usuario.ges_apellidos;
      this.api
        .PostCorreo(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if (exito == 1) {
              this.CerrarModalAgregarCorreos();
              this.alerta.RegistroAgregado();
              //this.BuscarInfAdicional(2);
              this.MostrarContactos = true;
              this.BuscarComplementos({
                tipo: 1,
                identificacion: this.PersonaInf.per_identificacion,
                servicio: this.AsignacionInf.pgs_id
              });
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
      cor_fecha_mod: this.Fechas.fechaFormato(datos.cor_fecha_mod),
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
          //this.BuscarInfAdicional(2);
          this.MostrarContactos = true;
          this.BuscarComplementos({
            tipo: 1,
            identificacion: this.PersonaInf.per_identificacion,
            servicio: this.AsignacionInf.pgs_id
          });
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
    dir_fecha_up: new FormControl(this.Fechas.fecha()),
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
      dir_fecha_up: this.Fechas.fecha(),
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
      datos.dir_origendatos = datos.dir_origendatos + ' UP/' + this.Usuario.ges_nombres + ' ' + this.Usuario.ges_apellidos;
      this.api
        .PutDirecciones(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if (exito == 1) {
              this.CerrarModalAgregarDirecciones();
              this.alerta.RegistroActualizado();
              //this.BuscarInfAdicional(3);
              this.MostrarContactos = true;
              this.BuscarComplementos({
                tipo: 1,
                identificacion: this.PersonaInf.per_identificacion,
                servicio: this.AsignacionInf.pgs_id
              });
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
              //this.BuscarInfAdicional(3);
              this.MostrarContactos = true;
              this.BuscarComplementos({
                tipo: 1,
                identificacion: this.PersonaInf.per_identificacion,
                servicio: this.AsignacionInf.pgs_id
              });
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
      dir_fecha_up: this.Fechas.fechaFormato(datos.dir_fecha_up),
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
          //this.BuscarInfAdicional(3);
          this.MostrarContactos = true;
          this.BuscarComplementos({
            tipo: 1,
            identificacion: this.PersonaInf.per_identificacion,
            servicio: this.AsignacionInf.pgs_id
          });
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
    telf_numero: new FormControl('', [Validators.required, this.validar.validarLongitudMinMax(7, 13), this.validar.VFN_SoloNumeros()]),
    telf_predeterminado: new FormControl(true),
    telf_estado: new FormControl(''),
    telf_descripcion: new FormControl(''),
    telf_fecha_mod: new FormControl(this.Fechas.fecha()),
    telf_esactivo: new FormControl(true),
    telf_origendatos: new FormControl('Gestion_Equifax'),
  });

  ResetTelefonosForms() {
    this.TelefonosForms.reset({
      telf_id: 0,
      per_id: 0,
      tiptelf_id: '',
      telf_numero: '',
      telf_predeterminado: true,
      telf_estado: '',
      telf_descripcion: '',
      telf_fecha_mod: this.Fechas.fecha(),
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
      datos.telf_origendatos = datos.telf_origendatos + ' UP/' + this.Usuario.ges_nombres + ' ' + 
      this.Usuario.ges_apellidos;
      this.api
        .PutTelefono(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if (exito == 1) {
              this.CerrarModalAgregarTelefonos();
              this.alerta.RegistroActualizado();
              //this.BuscarInfAdicional(4);
              this.MostrarContactos = true;
              this.BuscarComplementos({
                tipo: 1,
                identificacion: this.PersonaInf.per_identificacion,
                servicio: this.AsignacionInf.pgs_id
              });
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
      datos.telf_origendatos = 'Gestion_Equifax IN/' + this.Usuario.ges_nombres + ' ' + this.Usuario.ges_apellidos;
      this.api
        .PostTelefono(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if (exito == 1) {
              this.CerrarModalAgregarTelefonos();
              this.alerta.RegistroAgregado();
              //this.BuscarInfAdicional(4);
              this.MostrarContactos = true;
              this.BuscarComplementos({
                tipo: 1,
                identificacion: this.PersonaInf.per_identificacion,
                servicio: this.AsignacionInf.pgs_id
              });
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
      telf_numero: datos.telf_numero,
      telf_descripcion: datos.telf_descripcion,
      telf_predeterminado: datos.telf_predeterminado === '1' ? true : false,
      telf_estado: datos.telf_estado ?? '',
      telf_fecha_mod: this.Fechas.fechaFormato(datos.telf_fecha_mod),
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
          //this.BuscarInfAdicional(4);
          this.MostrarContactos = true;
          this.BuscarComplementos({
            tipo: 1,
            identificacion: this.PersonaInf.per_identificacion,
            servicio: this.AsignacionInf.pgs_id
          });
          this.alerta.RegistroEliminado();
        });
      }
    });
  }

  // ****************************************** MODAL INFORMACION CLIENTE *****************************************************************
  TituloFormularioInformacionCliente = '';
  TipoIdentificacion: any[] = [
    { id: 1, name: 'Cedula', value: '1' },
    { id: 2, name: 'Ruc', value: '2' },
    { id: 3, name: 'Pasaporte', value: '3' },
  ];

  Genero: any[] = [
    { id: 1, name: 'Hombre', value: 'M' },
    { id: 2, name: 'Mujer', value: 'F' },
    { id: 3, name: 'No responder', value: '3' },
  ];

  EstadoCivil: any[] = [
    { id: 1, name: 'Soltero/a', value: '1' },
    { id: 2, name: 'Casado/a', value: '2' },
    { id: 3, name: 'Divorciado/a', value: '3' },
    { id: 4, name: 'Viudo/a', value: '4' },
    { id: 5, name: 'Union-Libre', value: '5' },
    { id: 6, name: 'No especificado', value: '6' },
  ];

  EstadoRUC: any[] = [
    { id: 1, name: 'ACTIVO', value: 'ACTIVO' },
    { id: 2, name: 'SUSPENDIDO', value: 'SUSPENDIDO' },
    { id: 3, name: 'PASIVO', value: 'PASIVO' }
  ];

  TipoContribuyente: any[] = [
    { id: 1, name: 'SOCIEDAD', value: '1' },
    { id: 2, name: 'PERSONA NATURAL', value: '2' },
    { id: 3, name: 'OTROS', value: '3' },
  ];

  Regimen: any[] = [
    { id: 1, name: 'GENERAL', value: '1' },
    { id: 2, name: 'RIMPE', value: '2' },
  ];

  Categoria: any[] = [
    { id: 1, name: 'NEGOCIO POPULAR', value: '1' },
    { id: 2, name: 'EMPRENDEDOR', value: '2' },
  ];

  PersonaConsultaForms = new FormGroup({
    per_identificacion: new FormControl(''),
    per_nombrecompleto: new FormControl(''),
    per_fechanacimiento: new FormControl(this.Fechas.fecha()),
    per_genero: new FormControl(''),
    per_idtipodeidentificacion: new FormControl(''),
    per_idestadocivil: new FormControl(''),
    per_esempresa: new FormControl(true),
    per_descripcion: new FormControl(''),
    per_fallecido: new FormControl(true),
  });

  ResetPersonaConsultaForms() {
    this.PersonaConsultaForms.reset({
      per_identificacion: '',
      per_nombrecompleto: '',
      per_fechanacimiento: '',
      per_idtipodeidentificacion: '',
      per_genero: '',
      per_idestadocivil: '',
      per_descripcion: '',
      per_esempresa: true,
      per_fallecido: true,
    });
  }

  InformacionSRIForms = new FormGroup({
    infosri_actividadeconomica: new FormControl(''),
    infosri_nombrecomercial: new FormControl(''),
    infosri_cedulareplegal: new FormControl(''),
    infosri_nombrereplegal: new FormControl(''),
    infosri_estadoruc: new FormControl(''),
    infosri_tipocontribuyente: new FormControl(''),
    infosri_regimen: new FormControl(''),
    infosri_categoria: new FormControl(''),
  });

  ResetInformacionSRIForms() {
    this.InformacionSRIForms.reset({
      infosri_actividadeconomica: '',
      infosri_nombrecomercial: '',
      infosri_cedulareplegal: '',
      infosri_nombrereplegal: '',
      infosri_estadoruc: '',
      infosri_tipocontribuyente: '',
      infosri_regimen: '',
      infosri_categoria: ''
    });
  }

  AbrirModalInformacionCliente(num: number) {
    if (num == 0) {
      this.TituloFormularioInformacionCliente = 'Informacion';
    } else {
      this.TituloFormularioInformacionCliente = 'Editar';
    }

    this.PersonaConsultaForms.patchValue({
      per_identificacion: this.PersonaInf.per_identificacion,
      per_nombrecompleto: this.PersonaInf.per_nombrecompleto
    });

    (<HTMLElement>(
      document.getElementById('ModalInformacionCliente')
    )).classList.add('modal--show');
  }

  CerrarModalInformacionCliente() {
    (<HTMLElement>(
      document.getElementById('ModalInformacionCliente')
    )).classList.remove('modal--show');
    this.TituloFormularioInformacionCliente = '';
    this.ResetPersonaConsultaForms();
  }

  // ****************************************** OTROS ELEMENTOS *****************************************************************

  ////////////////////////////////////////  ELEMENTOS DE BUSQUEDA - DIRECCION   ////////////////////////////////////////////////

  PaisList: any[] = [];
  ListarPais() {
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

  ////////////////////////////////////////  ELEMENTOS DE BUSQUEDA - CALIFICADOR   ////////////////////////////////////////////////
  ListaCalificador: CalificadorI[] = [];
  ListarCalificador() {
    this.ListaCalificador = [];
    this.api
      .GetCalificadorFracionado(0, 0)
      .pipe(
        map((tracks) => {
          this.ListaCalificador = tracks['data'];
        }),
        catchError((error) => {
          this.loading = false;
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
    .subscribe();
  }

  /*
  SeleccionarCalificador() {
    let calif_id = this.ContratoForms.get('calif_id')?.value;
    this.ListaScore = [];

    this.ContratoForms.patchValue({
      sco_id: 0
    });

    if (calif_id) {
      this.ListarScores(calif_id);
    }
  }

  ListaScore: any[] = [];
  ListarScores(calif_id: number) {
    return this.api
      .GetScoreFracionadoFiltro(calif_id.toString(), 9)
      .pipe(map((tracks) => {
        this.ListaScore = tracks['data'];
      }))
    .subscribe();
  }
  */
  ////////////////////////////////////////  ELEMENTOS DE BUSQUEDA - SERVICIO   ////////////////////////////////////////////////
  /*
  ListaProducto: Producto_ServicioI[] = [];
  ListarProductoServicio() {
    this.ListaProducto = [];

    this.api.GetProductoServicioFracionado(0, 0).pipe(
      map((tracks) => {
        this.ListaProducto = tracks['data'];

        let servicioId: number | undefined;

        if (this.TituloFormulario === 'Editar') {
          servicioId = this.ContratoInf?.serv_id;
        } else {
          servicioId = this.GestionLlamadaInf?.serv_id;
        }

        if (servicioId !== undefined) {
          this.ListaProducto = this.ListaProducto.filter(
            (x: any) => x.serv_id === servicioId
          );
        } else {
          console.warn('No se pudo obtener el serv_id para filtrar productos');
        }

      }),
      catchError((error) => {
        this.loading = false;
        this.alerta.ErrorAlRecuperarElementos();
        throw new Error(error);
      })
    ).subscribe();
  }
  */
  ListaProductos: any[] = [];
  ListarProducto(serv_id: number) {
    return this.api
      .GetProductoServicioFracionadoFiltro(serv_id.toString(), 9)
      .pipe(map((tracks) => {
        this.ListaProductos = tracks['data'];
      }))
    .subscribe();
  }

  SeleccionarProducto() {
    let prodserv_id = this.ContratoForms.get('prodserv_id')?.value;
    this.ListaPlan = [];

    this.ContratoForms.patchValue({
      planserv_id: 0
    });

    if (prodserv_id) {
      this.ListarPlan(prodserv_id);
    }
  }

  ListaPlan: any[] = [];
  ListarPlan(prodserv_id: number) {
    return this.api
      .GetPlanServicioFracionadoFiltro(prodserv_id.toString(), 9)
      .pipe(map((tracks) => {
        this.ListaPlan = tracks['data'];
      }))
    .subscribe();
  }

  registrarClienteContrato(dato: Cliente_ContratoI, c: number, mensaje: string) {
    this.api
      .PostClienteContrato(dato)
      .pipe(
        map((tracks) => {
          const exito = tracks['exito'];
          if (exito == 1) {
            const id = tracks['data'];
            const objeto: CabeceraDocumentos =
            {
              cab_doc_id: 0,
              cli_con_id: id,
              cab_doc_gestorsubeid: Number(this.Usuario.ges_id),
              cab_doc_aprobado: '1',
              cab_doc_observacion: mensaje,
              cab_doc_tipo: null,
              cab_doc_esactivo: '1',
              cab_doc_secarga: null,
              contid: c,
              detalles: []
            };
            this.registrarCabAuto(objeto);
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
  }

  registrarCabAuto(dato: CabeceraDocumentos) {
    this.api
      .PostCD(dato)
      .pipe(
        map((tracks) => {
          const exito = tracks['exito'];
          if (exito == 1) {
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
  }

  contratoRecuperado: any;

  buscarInformacionContrato(valor: string, tipo: number) {
    this.api
      .GetContratoFiltrarContratoXEstadoRecUnico(valor, tipo)
      .pipe(
        map((tracks) => {
          this.contratoRecuperado = tracks['data'];
          console.log(this.contratoRecuperado)
          if (this.contratoRecuperado.est_descripcion === 'ENVIADO A GENERAR') {
            const objeto: Cliente_ContratoI =
            {
              cli_con_id: 0,
              cont_id: this.contratoRecuperado.cont_id,
              ests_id: this.contratoRecuperado.ests_id,
              clicon_entrega_documentos_gestor: this.contratoRecuperado.cont_gestorquegenera.toString(),
              clicon_entrega_documentos_coordinador: this.Usuario.ges_id.toString(),
              ges_id_interactua: Number(this.Usuario.ges_id),
              clicon_esactivo: '1'
            };
            
            const calificacion = this.contratoRecuperado.calif_calificacion ?? '-';
            const ruc = this.contratoRecuperado.cont_ruc ?? '-';
            const razonSocial = this.contratoRecuperado.cont_razonsocial ?? '-';
            const representante = this.contratoRecuperado.infosri_nombrereplegal ?? '-';
            const cedulaRep = this.contratoRecuperado.infosri_cedulareplegal ?? '-';
            const actividad = this.contratoRecuperado.cont_actividadcomercial ?? '-';
            const contactos = this.contratoRecuperado.cont_contactos ?? '-';
            const email = this.contratoRecuperado.cont_correos ?? '-';
            //const tipoPlan = this.contratoRecuperado.planserv_descripcion ?? '-';
            const tipoPlan = this.contratoRecuperado.cont_tipo_plan ?? '-';
            const plan = this.contratoRecuperado.planserv_nombre + '' + 
            this.contratoRecuperado.cont_consultas + ' al mes $' 
            + this.contratoRecuperado.cont_precio + ' + IVA' + ' EXCEPCIÓN DE ZONA APROBADA POR MIGUEL ARCOS';
            const formaPago = this.contratoRecuperado.formaPago ?? '-';
            const lead = this.contratoRecuperado.lead ?? '-';
            const direccion = this.contratoRecuperado.cont_direccion ?? '-';

            const mensaje = `
              <p class="obs-intro">Buenos días, por favor ayúdeme generando un contrato:</p>

              <div class="obs-grid">
                <div class="rowObs"><span class="lbl">Experto con calificación: </span><span class="val">${calificacion}</span></div>
                <div class="rowObs"><span class="lbl">RUC: </span><span class="val">${ruc}</span></div>
                <div class="rowObs"><span class="lbl">Razón social: </span><span class="val">${razonSocial}</span></div>
                <div class="rowObs"><span class="lbl">Representante legal: </span><span class="val">${representante}</span></div>
                <div class="rowObs"><span class="lbl">Cédula rep. legal: </span><span class="val">${cedulaRep}</span></div>
                <div class="rowObs"><span class="lbl">Actividad Comercial: </span><span class="val">${actividad}</span></div>
                <div class="rowObs"><span class="lbl">Contactos: </span><span class="val">${contactos}</span></div>
                <div class="rowObs"><span class="lbl">Email: </span><span class="val">${email}</span></div>
                <div class="rowObs"><span class="lbl">Tipo de Plan: </span><span class="val">${tipoPlan}</span></div>
                <div class="rowObs"><span class="lbl">Plan a contratar: </span><span class="val">${plan}</span></div>
                <div class="rowObs"><span class="lbl">Forma de Pago: </span><span class="val">${formaPago}</span></div>
                <div class="rowObs"><span class="lbl">Dirección: </span><span class="val">${direccion}</span></div>
                <div class="rowObs"><span class="lbl">Lead: </span><span class="val">${lead}</span></div>
              </div>
            `;

            const aux2 = this.contratoRecuperado.cont_id;

            this.registrarClienteContrato(objeto, aux2, mensaje);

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
}
