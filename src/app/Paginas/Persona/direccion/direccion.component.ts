import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { Alertas } from 'src/app/Control/Alerts';
import { Fechas } from 'src/app/Control/Fechas';
import { ApiService } from 'src/app/service/api.service';
import {
  ResultadoGestorI,
  ResultadoMenuI,
  ResultadoPermisosI,
} from 'src/app/Modelos/login.interface';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { catchError, map } from 'rxjs';
import { PersonaI, DireccionI, Tipo_DireccionI, Tipo_TelefonoI } from 'src/app/Modelos/response.interface';
import { TipoDeTexto } from 'src/app/Control/TipoDeTexto';
import * as XLSX from 'xlsx';

@Component({
  selector: 'app-direccion',
  templateUrl: './direccion.component.html',
  styleUrl: './direccion.component.css'
})

export class DireccionComponent implements OnInit {  
  constructor(
    private router: Router,
    private api: ApiService,
    private alerta: Alertas,
    public Fechas: Fechas,
    private cookeService: CookieService,
    public validar: TipoDeTexto
  ) {}

  ngOnInit(): void {
    this.ListarElementos(1);
  }

  ListaPersonas: PersonaI[] = [];
  ListaTipoTelefono: Tipo_TelefonoI[] = [];
  permisos: ResultadoPermisosI = JSON.parse(localStorage.getItem('usuario')!);
  Usuario: ResultadoGestorI = this.permisos.gestor;
  Menu: ResultadoMenuI[] = this.permisos.menu;
  PaginaActual: ResultadoMenuI = this.Menu.find((elemento) => {
    return elemento.men_url === 'direccion';
  }) as ResultadoMenuI;
  ConstanteFraccion: number = Number(this.Usuario.usr_fraccion_datos);
  RangoDatos: number = Number(this.Usuario.usr_rango_datos);
  LecturaEscritura: number = Number(this.PaginaActual.men_lectura);
  PaginaNombre: string = this.PaginaActual.men_descripcion;
  loading: boolean = false;

  // ****************************************** CONTROLES DE BUSQUEDA *****************************************************************
  ParametrosDeBusqueda: Array<string> = [
    '',
    'Identificación',
    'Nombre Completo',
    'Nombre Incompleto',
    'Dirección Completo',
    'Dirección Incompleto',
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
    this.txtBusqueda.patchValue(this.txtBusqueda.value!.toUpperCase());
  }

  // ****************************************** LISTAR ELEMENTOS *****************************************************************
  ListaDirecciones: any[] = [];

  ListarElementos(num: number) {
    this.GetBusquedaPor('');
    if (num === 1) {
      this.ListaDirecciones = [];
      this.FraccionDatos = 0;
    }

    this.ListaDirecciones = [];
    this.loading = true;
    this.api
      .GetDireccionesFracionado(this.FraccionDatos, this.RangoDatos)
      .pipe(
        map((tracks) => {
          this.ListaDirecciones = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this.ListaDirecciones.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this.ListaDirecciones.length;
            this.FraccionarValores(
              0,
              this.ListaDirecciones,
              this.ConstanteFraccion
            );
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

  FiltrarElemento() {
    const valor: any = this.txtBusqueda.value?.toString();
    let tipo: number;
    if (this.itemBusqueda.value === 'Estado') {
      tipo = 0;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Identificación') {
      tipo = 1;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Nombre Completo') {
      tipo = 2;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Nombre Incompleto') {
      tipo = 3;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Dirección Incompleto') {
      tipo = 4;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Dirección Completo') {
      tipo = 5;
      this.GetFiltrarElemento(valor, tipo);
    }
  }
  
  GetFiltrarElemento(valor: string, tipo: number) {
    this.ListaDirecciones = [];
    this.loading = true;
    this.api
      .GetDireccionesFracionadoFiltro(valor, tipo)
      .pipe(
        map((tracks) => {
          this.ListaDirecciones = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this.ListaDirecciones.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this.ListaDirecciones.length;
            this.FraccionarValores(
              0,
              this.ListaDirecciones,
              this.ConstanteFraccion
            );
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
  
  /************************************** AGREGAR ELEMENTO  ******************************************************** */
  TituloFormulario = '';
  Persona = new FormControl({ value: 0, disabled: false }, Validators.required);

  BusquedaCedulaForms = new FormGroup({
    per_identificacion: new FormControl('', Validators.required)
  });

  ResetBusquedaCedulaForms() {
    this.BusquedaCedulaForms.reset({
      per_identificacion: '',
    });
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

  DireccionesForms = new FormGroup({
    dir_id: new FormControl(0, Validators.required),
    per_id: new FormControl('', Validators.required),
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
    dir_fecha_act: new FormControl(this.Fechas.fecha()),
    dir_fecha_desact: new FormControl(this.Fechas.fecha()),
    dir_fecha_in: new FormControl(this.Fechas.fecha()),
    dir_fecha_up: new FormControl(this.Fechas.fecha()),
    dir_esactivo: new FormControl(true),
    dir_origendatos: new FormControl('Gestion_Equifax'),
  });  

  ResetDireccionesForms() {
    this.DireccionesForms.reset({
      dir_id: 0,
      per_id: '',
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
      dir_fecha_act: this.Fechas.fecha(),
      dir_fecha_desact: this.Fechas.fecha(),
      dir_fecha_in: this.Fechas.fecha(),
      dir_fecha_up: this.Fechas.fecha(),
      dir_esactivo: true,
      dir_origendatos: 'Gestion_Equifax',
    }); 
  }

  ActDesControles(num: number) {
    if (num === 0) {
      //inactivos
      this.DireccionesForms.get('dir_id')?.disable();
      this.DireccionesForms.get('per_id')?.disable();
      this.DireccionesForms.get('dir_tip_id')?.disable();
      this.DireccionesForms.get('dir_completa')?.disable();
      this.DireccionesForms.get('dir_calle_principal')?.disable();
      this.DireccionesForms.get('dir_calle_secundaria')?.disable();
      this.DireccionesForms.get('dir_referencia')?.disable();
      this.DireccionesForms.get('pais_id')?.disable();
      this.DireccionesForms.get('pro_id')?.disable();
      this.DireccionesForms.get('cant_id')?.disable();
      this.DireccionesForms.get('parr_id')?.disable();
      this.DireccionesForms.get('dir_observacion')?.disable();
      this.DireccionesForms.get('dir_fecha_act')?.disable();
      this.DireccionesForms.get('dir_fecha_desact')?.disable();
      this.DireccionesForms.get('dir_fecha_in')?.disable();
      this.DireccionesForms.get('dir_fecha_up')?.disable();
      this.DireccionesForms.get('dir_esactivo')?.disable();
      this.DireccionesForms.get('dir_origendatos')?.disable();
      this.PersonaConsultaForms.get('per_identificacion')?.disable();
      this.PersonaConsultaForms.get('per_nombrecompleto')?.disable();
    }

    if (num === 1) {
      //activos
      this.DireccionesForms.get('dir_id')?.enable();
      this.DireccionesForms.get('per_id')?.enable();
      this.DireccionesForms.get('dir_tip_id')?.enable();
      this.DireccionesForms.get('dir_completa')?.enable();
      this.DireccionesForms.get('dir_calle_principal')?.enable();
      this.DireccionesForms.get('dir_calle_secundaria')?.enable();
      this.DireccionesForms.get('dir_referencia')?.enable();
      this.DireccionesForms.get('pais_id')?.enable();
      this.DireccionesForms.get('pro_id')?.enable();
      this.DireccionesForms.get('cant_id')?.enable();
      this.DireccionesForms.get('parr_id')?.enable();
      this.DireccionesForms.get('dir_observacion')?.enable();
      this.DireccionesForms.get('dir_fecha_act')?.enable();
      this.DireccionesForms.get('dir_fecha_desact')?.enable();
      this.DireccionesForms.get('dir_fecha_in')?.enable();
      this.DireccionesForms.get('dir_fecha_up')?.enable();
      this.DireccionesForms.get('dir_esactivo')?.enable();
      this.DireccionesForms.get('dir_origendatos')?.enable();
      this.BusquedaCedulaForms.get('per_identificacion')?.enable();
    }

    if (num === 2) {
      //edicion
      this.DireccionesForms.get('per_id')?.enable();
      this.DireccionesForms.get('dir_tip_id')?.enable();
      this.DireccionesForms.get('dir_completa')?.enable();
      this.DireccionesForms.get('dir_calle_principal')?.enable();
      this.DireccionesForms.get('dir_calle_secundaria')?.enable();
      this.DireccionesForms.get('dir_referencia')?.enable();
      this.DireccionesForms.get('pais_id')?.enable();
      this.DireccionesForms.get('pro_id')?.enable();
      this.DireccionesForms.get('cant_id')?.enable();
      this.DireccionesForms.get('parr_id')?.enable();
      this.DireccionesForms.get('dir_observacion')?.enable();
      this.DireccionesForms.get('dir_esactivo')?.enable();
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
      this.TituloFormulario = 'Visualizar';
      this.ActDesControles(0);
    }
  }

  CerrarAgregarEditarElemento() {
    this.EncerarComponentes();
  }

  GuardarObjeto(datos: any) {
    datos.dir_tip_id = Number(datos.dir_tip_id);
    datos.per_id = Number(datos.per_id);
    datos.pais_id = Number(datos.pais_id);
    datos.pro_id = Number(datos.pro_id);
    datos.cant_id = Number(datos.cant_id);
    datos.parr_id = Number(datos.parr_id);
    datos.dir_esactivo = datos.dir_esactivo.toString() === 'true' ? '1' : '0';
    if (this.TituloFormulario === 'Editar') {
      this.api
        .PutDirecciones(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if (exito == 1) {
              this.ListarElementos(1);
              this.CerrarAgregarEditarElemento();
              this.EncerarComponentes();
              // this.TextoFiltro.patchValue('');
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
        .PostDirecciones(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if (exito == 1) {
              this.ListarElementos(1);
              this.CerrarAgregarEditarElemento();
              this.EncerarComponentes();
              // this.TextoFiltro.patchValue('');
              this.alerta.RegistroAgregado();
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
    }
  }

  /************************************** EDITAR ELEMENTO  ******************************************************** */
  ActualizaEstado(elemento: DireccionI) {
    elemento.dir_esactivo = (elemento.dir_esactivo == '1' ? 0 : 1).toString();
    this.api.PutDirecciones(elemento).subscribe((x) => this.ListarElementos(1));
  }

  EliminarElemento(elemento: DireccionI) {
    this.alerta.EliminarRegistro().then((confirmado) => {
      if (confirmado) {
        elemento.dir_esactivo = '3';
        this.api.PutDirecciones(elemento).subscribe((x) => {
          this.ListarElementos(1);
          this.alerta.RegistroEliminado();
        });
      }
    });
  }

  CargarElemento(datos: any, num: number) {
    this.BusquedaCedulaForms.patchValue({
      per_identificacion: datos.per_identificacion
    });

    this.PersonaConsultaForms.patchValue({
      per_identificacion: datos.per_identificacion,
      per_nombrecompleto: datos.per_nombrecompleto
    });

    this.DireccionesForms.patchValue({
      dir_id: datos.dir_id,
      per_id: datos.per_id,
      dir_tip_id: datos.dir_tip_id ?? '',
      dir_completa: datos.dir_completa,
      dir_calle_principal: datos.dir_calle_principal,
      dir_calle_secundaria: datos.dir_calle_secundaria,
      dir_referencia: datos.dir_referencia,
      pais_id: datos.pais_id ?? '',
      pro_id: datos.pro_id ?? '',
      cant_id: datos.cant_id ?? '',
      parr_id: datos.parr_id ?? '',
      dir_observacion: datos.dir_observacion,
      dir_fecha_act: this.Fechas.fechaFormato(datos.dir_fecha_act),
      dir_fecha_desact: this.Fechas.fechaFormato(datos.dir_fecha_desact),
      dir_fecha_in: this.Fechas.fechaFormato(datos.dir_fecha_in),
      dir_fecha_up: this.Fechas.fechaFormato(datos.dir_fecha_up),
      dir_esactivo: datos.dir_esactivo === '1' ? true : false,
      dir_origendatos: datos.dir_origendatos,
    });
    if (num != 1) {
      this.ListarTipoDirecciones();
      this.ListarPais();
      const paisId = datos.pais_id?.toString();
      const proId = datos.pro_id?.toString();
      const cantId = datos.cant_id?.toString();

      this.ListarProvincia(paisId).add(() => {
        this.ListarCanton(proId).add(() => {
          this.ListarParroquia(cantId);
        });
      });
      this.ClienteInf.patchValue(datos.per_nombrecompleto);
    }
    this.AgregarEditarElemento(num);
  }

  // ****************************************** OTROS ELEMENTOS *****************************************************************
  PersonaSeleccionado!: PersonaI | null;

  ////////////////////////////////////////  ELEMENTOS DE BUSQUEDA - PERSONA   ////////////////////////////////////////////////
  ClienteInf = new FormControl(
    { value: '', disabled: true },
    Validators.required
  );

  NoHayDatos() {
    this.alerta.AlertaValidacionOk('Revise la informacion del cliente');
  }

  BuscarCliente() {
    const CargandoLoad = document.getElementById(
      'Cargando'
    ) as HTMLInputElement;
    let identificacion =
      this.BusquedaCedulaForms.get('per_identificacion')?.value?.trim();
    if (identificacion?.length == 13 || identificacion?.length == 10) {
      CargandoLoad.classList.add('modal--show');
      this.api
        .GetPersonaFracionadoFiltro(identificacion!, 10)
        .pipe(
          map((tracks) => {
            const datos = tracks['data'];
            CargandoLoad.classList.remove('modal--show');
            if (!datos) {
              this.alerta.NoExistenDatos();
            } else {
              this.PersonaSeleccionado = datos;
              this.ClienteInf.patchValue(datos.per_nombrecompleto);
              this.Persona.patchValue(datos.per_id);
              this.DireccionesForms.get('per_id')?.patchValue(datos.per_id);
            }
          }),
          catchError((error) => {
            this.alerta.ErrorAlRecuperarElementos();
            throw new Error(error);
          })
        )
      .subscribe();
    } else {
      this.ClienteInf.patchValue('');
      this.Persona.patchValue(0);
      this.DireccionesForms.patchValue({
        per_id: '',
      });
    }
  }

  ListarPersonas()
  {
    this.ListaPersonas = [];
    this.api
      .GetPersonaFracionado(this.FraccionDatos, this.RangoDatos)
      .pipe(
      map((tracks) => {
        this. ListaPersonas = tracks['data'];
        // this.DatosTemporalesBusqueda = tracks['data'];
        if (this. ListaPersonas.length === 0) {
          this.loading = false;
          this.alerta.NoExistenDatos();
        } else {
          // this.loading = false;
          // this.ContadorDatosGeneral = this. ListaCorreo.length;
          // this.FraccionarValores(
          //   this. ListaCorreo,
          //   this.ConstanteFraccion
          // );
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
    this.ProvinciaList = [];
    this.CantonList = [];
    this.ParroquiaList = [];

    this.DireccionesForms.patchValue({
      pro_id: '',
      cant_id: '',
      parr_id: ''
    });

    if (pais_id) {
      this.ListarProvincia(pais_id.toString());
    }
  }

  ProvinciaList: any[] = [];
  ListarProvincia(pais_id: string) {
  return this.api
    .GetProvinciaFracionadoFiltro(pais_id, 9)
    .pipe(map((tracks) => {
      this.ProvinciaList = tracks['data'];
    }))
    .subscribe();
  }

  SeleccionarProvincia() {
    let pro_id = this.DireccionesForms.get('pro_id')?.value;
    this.CantonList = [];
    this.ParroquiaList = [];

    this.DireccionesForms.patchValue({
      cant_id: '',
      parr_id: ''
    });

    if (pro_id) {
      this.ListarCanton(pro_id.toString());
    }
  }

  CantonList: any[] = [];
  ListarCanton(pro_id: string) {
  return this.api
    .GetCantonFracionadoFiltro(pro_id, 9)
    .pipe(map((tracks) => {
      this.CantonList = tracks['data'];
    }))
    .subscribe();
  }
  
  SeleccionarCanton() {
    let cant_id = this.DireccionesForms.get('cant_id')?.value;
    this.ParroquiaList = [];

    this.DireccionesForms.patchValue({
      parr_id: ''
    });

    if (cant_id) {
      this.ListarParroquia(cant_id.toString());
    }
  }

  ParroquiaList: any[] = [];
  ListarParroquia(cant_id: string) {
    return this.api
      .GetParroquiaFracionadoFiltro(cant_id, 9)
      .pipe(map((tracks) => {
        this.ParroquiaList = tracks['data'];
      }))
      .subscribe();
  }

  ////////////////////////////////////////  CLIENTE   ////////////////////////////////////////////////
  TipoIdentificacion: any[] = [
    { id: 1, name: 'Cedula', value: '1' },
    { id: 2, name: 'Ruc', value: '2' },
    { id: 3, name: 'Pasaporte', value: '3' },
  ];

  Genero: any[] = [
    { id: 1, name: 'Hombre', value: 'M' },
    { id: 2, name: 'Mujer', value: 'F' },
    { id: 3, name: 'No responder', value: '0' },
  ];

  EstadoCivil: any[] = [
    { id: 1, name: 'Soltero/a', value: '1' },
    { id: 2, name: 'Casado/a', value: '2' },
    { id: 3, name: 'Divorciado/a', value: '3' },
    { id: 4, name: 'Viudo/a', value: '4' },
    { id: 5, name: 'Union-Libre', value: '5' },
    { id: 6, name: 'No especificado', value: '6' },
  ];

  ModoVistaPersona: boolean = false;
  PersonaForms = new FormGroup({
    per_id: new FormControl( 0, Validators.required),
    per_identificacion: new FormControl('', Validators.required),
    per_nombrecompleto: new FormControl('', Validators.required),
    per_fechanacimiento: new FormControl('', Validators.required),
    per_genero: new FormControl(''),
    per_idtipodeidentificacion: new FormControl(''),
    per_idestadocivil: new FormControl(''),
    per_esempresa: new FormControl(true),
    per_descripcion: new FormControl(''),
    per_fecha_act: new FormControl(this.Fechas.fecha()),
    per_fecha_desact: new FormControl(this.Fechas.fecha()),
    per_fecha_in: new FormControl(this.Fechas.fecha()),
    per_fecha_mod: new FormControl(this.Fechas.fecha()),
    per_esactivo: new FormControl(true),
    per_fallecido: new FormControl(true),
  }
  ,
  {
    validators: [
      this.validar.ValidatorTipo_Identificacion(
        'per_identificacion',
        'per_idtipodeidentificacion'
      ),
    ],
  });

  ResetPersonaForms() {
    this.PersonaForms.reset({
      per_id: 0,
      per_identificacion: '',
      per_nombrecompleto: '',
      per_fechanacimiento: '',
      per_idtipodeidentificacion: '',
      per_genero: '',
      per_idestadocivil: '',
      per_descripcion: '',
      per_esempresa: true,
      per_fecha_act: this.Fechas.fecha(),
      per_fecha_desact: this.Fechas.fecha(),
      per_fecha_in: this.Fechas.fecha(),
      per_fecha_mod: this.Fechas.fecha(),
      per_esactivo: true,
      per_fallecido: true,
    });
  }
  
  VerPersona() {
    this.PersonaForms.get('per_id')?.disable()
    this.PersonaForms.get('per_idtipodeidentificacion')?.disable()
    this.PersonaForms.get('per_identificacion')?.disable()
    this.PersonaForms.get('per_nombrecompleto')?.disable()
    this.PersonaForms.get('per_fechanacimiento')?.disable()
    this.PersonaForms.get('per_genero')?.disable()
    this.PersonaForms.get('per_idestadocivil')?.disable()
    this.PersonaForms.get('per_esempresa')?.disable()
    this.PersonaForms.get('per_descripcion')?.disable()
    this.PersonaForms.get('per_esactivo')?.disable()
    this.PersonaForms.get('per_fallecido')?.disable()
    this.ModoVistaPersona = true;
    (<HTMLElement>document.getElementById('ModalPersona')).classList.add(
      'modal--show'
    );
    this.PersonaForms.patchValue({
      per_id: this.PersonaSeleccionado!.per_id,
      per_idtipodeidentificacion: this.PersonaSeleccionado!.per_idtipodeidentificacion.toString(),
      per_identificacion: this.PersonaSeleccionado!.per_identificacion,
      per_nombrecompleto: this.PersonaSeleccionado!.per_nombrecompleto,
      per_fechanacimiento: this.Fechas.fechaCortaFormato(
        this.PersonaSeleccionado!.per_fechanacimiento
      ),
      per_genero: this.PersonaSeleccionado!.per_genero,
      per_idestadocivil: this.PersonaSeleccionado!.per_idestadocivil,
      per_fallecido: this.PersonaSeleccionado!.per_fallecido === '1' ? true : false,
      per_esempresa: this.PersonaSeleccionado!.per_esempresa === '1' ? true : false,
      per_descripcion: this.PersonaSeleccionado!.per_descripcion,
      per_esactivo: this.PersonaSeleccionado!.per_esactivo === '1' ? true : false
    });
  }

  AbrirModalPersona() {
    this.DireccionesForms.patchValue({ per_id: '' });
    this.Persona.patchValue(0);
    (<HTMLElement>document.getElementById('ModalPersona')).classList.add(
      'modal--show'
    );
  }

  CerrarModalPersona() {
    this.PersonaForms.get('per_idtipodeidentificacion')?.enable();
    this.PersonaForms.get('per_identificacion')?.enable();
    this.PersonaForms.get('per_nombrecompleto')?.enable();
    this.PersonaForms.get('per_fechanacimiento')?.enable();
    this.PersonaForms.get('per_genero')?.enable();
    this.PersonaForms.get('per_idestadocivil')?.enable();
    this.PersonaForms.get('per_fallecido')?.enable();
    this.PersonaForms.get('per_esempresa')?.enable();
    this.PersonaForms.get('per_descripcion')?.enable();
    this.PersonaForms.get('per_esactivo')?.enable();
    this.ModoVistaPersona = false;
    (<HTMLElement>document.getElementById('ModalPersona')).classList.remove(
      'modal--show'
    );
    this.ResetPersonaForms();
  }

  GuardarObjetoPersona(datos: any) {
    const minDate = new Date('1969-12-31').toISOString().split('T')[0];
    datos.per_fechanacimiento = datos.per_fechanacimiento == '' ? minDate : datos.per_fechanacimiento;
    datos.per_genero = datos.per_genero[0];
    datos.per_idestadocivil = datos.per_idestadocivil[0];
    datos.per_idtipodeidentificacion = Number(datos.per_idtipodeidentificacion);

    datos.per_esactivo = datos.per_esactivo.toString() === 'true' ? '1' : '0';

    datos.per_esempresa = datos.per_esempresa.toString() === 'true' ? '1' : '0';

    datos.per_fallecido = datos.per_fallecido.toString() === 'true' ? '1' : '0';

    this.api
      .PostPersona(datos)
      .pipe(
        map((tracks) => {
          const exito = tracks['exito'];
          if (exito == 1) {
            this.CerrarModalPersona();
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
  }

  //////////////////////////////////////////  TIPO DIRECION   /////////////////////////////////////////////////////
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

  TipoDireccionesForms = new FormGroup({
    dir_tip_id: new FormControl(0, Validators.required),
    dir_tip_descripcion: new FormControl('', Validators.required),
    dir_tip_fecha_act: new FormControl(this.Fechas.fecha()),
    dir_tip_fecha_desact: new FormControl(this.Fechas.fecha()),
    dir_tip_fecha_in: new FormControl(this.Fechas.fecha()),
    dir_tip_fecha_up: new FormControl(this.Fechas.fecha()),
    dir_tip_esactivo: new FormControl(true),
  });

  ResetTipoDireccionesForms() {
    this.TipoDireccionesForms.reset({
      dir_tip_id: 0,
      dir_tip_descripcion: '',
      dir_tip_fecha_act: this.Fechas.fecha(),
      dir_tip_fecha_desact: this.Fechas.fecha(),
      dir_tip_fecha_in: this.Fechas.fecha(),
      dir_tip_fecha_up: this.Fechas.fecha(),
      dir_tip_esactivo: true,
    });
  }

  AbrirModalTipoDirecciones() {
    this.DireccionesForms.patchValue({ dir_tip_id: '' });
    this.TipoDireccionList = [];
    (<HTMLElement>document.getElementById('ModalTipoDirecciones')).classList.add(
      'modal--show'
    );
  }

  CerrarModalTipoDirecciones() {
    (<HTMLElement>document.getElementById('ModalTipoDirecciones')).classList.remove(
      'modal--show'
    );
    this.ResetTipoDireccionesForms();
  }

  GuardarObjetoTipoDirecciones(datos: any) {
    datos.dir_tip_esactivo =
    datos.dir_tip_esactivo.toString() === 'true' ? '1' : '0';

    this.api
      .PostTipo_Direccion(datos)
      .pipe(
        map((tracks) => {
          const exito = tracks['exito'];
          if (exito == 1) {
            this.CerrarModalTipoDirecciones();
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
  }

  // ****************************************** ENCERAR COMPONENTES *****************************************************************
  EncerarComponentes() {
    // this.UsuarioVista = null;
    this.TipoDireccionList = [];
    this.Persona.patchValue(0);
    this.PersonaSeleccionado = null;
    this.ClienteInf.patchValue('');
    this.ResetBusquedaCedulaForms();
    this.ResetPersonaConsultaForms();
    this.ResetDireccionesForms();
    this.PaisList = [];
    this.ProvinciaList = [];
    this.CantonList = [];
    this.ParroquiaList = [];
    /************ variables de Contenido ********** */
    this.loading = false;
    // this.visible = false;
    // this.FraccionDatos = 0;
    // this.DatosBienInmueble = [];
    this.itemBusqueda.patchValue('');
    this.txtBusqueda.patchValue('');
    // this.buscarPersona.patchValue('');

    this.TituloFormulario = '';
    this.ActDesControles(0);
  }

  // ****************************************** PAGINACION *****************************************************************
  DatosCargaMasiva!: any[];
  DatosTemporales: any[] = [];
  ContadorDatos: number = 0;
  RangoPaginacion: number = 0;
  InicioPaginacion: number = 0;
  FinalPaginacion: number = 0;
  FraccionDatos: number = 0;
  ContadorDatosGeneral: number = 0;

  FraccionarValores(tipo: number, datos?: any, rango?: number) {
    if (rango != null && datos != null) {
      if (tipo == 0) {
        this.EncerarVariablesPaginacion(0);
        this.ContadorDatos = datos.length;
        this.DatosTemporales = datos;
        this.RangoPaginacion = rango;
        this.FinalPaginacion = rango;
        this.DatosCargaMasiva = datos.slice(
          this.InicioPaginacion,
          this.FinalPaginacion
        );
      }
    } else {
      if (tipo == 0) {
        this.DatosCargaMasiva = this.DatosTemporales.slice(
          this.InicioPaginacion,
          this.FinalPaginacion
        );
      }
    }
  }

  BtnNext(tipo: number, rango?: number) {
    if (tipo == 0) {
      if (rango != null) {
        this.FraccionDatos = this.FraccionDatos + this.RangoDatos;
        this.ListarElementos(2);
      }
      this.InicioPaginacion = this.InicioPaginacion + this.RangoPaginacion;
      this.FinalPaginacion = this.FinalPaginacion + this.RangoPaginacion;
      this.FraccionarValores(0);
    }
  }

  BtnPrevious(tipo: number, rango?: number) {
    if (tipo == 0) {
      if (rango != null) {
        this.FraccionDatos = this.FraccionDatos - this.RangoDatos;
        this.ListarElementos(2);
      }

      if (this.InicioPaginacion >= this.RangoPaginacion) {
        this.InicioPaginacion = this.InicioPaginacion - this.RangoPaginacion;
        this.FinalPaginacion = this.FinalPaginacion - this.RangoPaginacion;
        this.FraccionarValores(0);
      }
    }
  }

  EncerarVariablesPaginacion(tipo: number) {
    if (tipo == 0) {
      this.ContadorDatos = 0;
      this.RangoPaginacion = 0;
      this.InicioPaginacion = 0;
      this.FinalPaginacion = 0;
      this.DatosTemporales = [];
    }
  }

  /*********************  FILTRO MODO GENERAL *********************** */
  DatosTemporalesBusqueda: any[] = [];
  FirltroPor: string = '';

  FiltrarPor(filtro: string, etiqueta: number) {
    const TxtFiltro = document.getElementById(
      'TxtFiltro' + etiqueta
    ) as HTMLInputElement;
    const ThDescripcion = document.getElementById(
      'ThDescripcion' + etiqueta
    ) as HTMLInputElement;
    const ThIdentificacion = document.getElementById(
      'ThIdentificacion' + etiqueta
    ) as HTMLInputElement;
    const ThDireccion = document.getElementById(
      'ThDireccion' + etiqueta
    ) as HTMLInputElement;

    const lblFiltro = document.getElementById(
      'lblFiltro' + etiqueta
    ) as HTMLInputElement;
    lblFiltro.textContent = filtro;
    ThDescripcion.style.color = '';
    ThIdentificacion.style.color = '';
    ThDireccion.style.color = '';
    TxtFiltro.value = '';
    TxtFiltro.disabled = false;
    TxtFiltro.focus();
  }

  FiltrarLista(num: number, etiqueta: number) {
    const TxtFiltro = document.getElementById(
      'TxtFiltro' + etiqueta
    ) as HTMLInputElement;
    const lblFiltro = document.getElementById(
      'lblFiltro' + etiqueta
    ) as HTMLInputElement;
    const contador = TxtFiltro.value!.length;
    this.EncerarVariablesPaginacion(0);
    lblFiltro.textContent != 'Correo'
      ? (TxtFiltro.value = TxtFiltro.value!.toUpperCase())
      : (TxtFiltro.value = TxtFiltro.value!);
    const ThDescripcion = document.getElementById(
      'ThDescripcion' + etiqueta
    ) as HTMLInputElement;
    const ThIdentificacion = document.getElementById(
      'ThIdentificacion' + etiqueta
    ) as HTMLInputElement;
    const ThDireccion = document.getElementById(
      'ThDireccion' + etiqueta
    ) as HTMLInputElement;

    if (lblFiltro.textContent === 'Nombres') {
      let nombre = TxtFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaDirecciones.filter((elemento) => {
          return elemento.per_nombrecompleto.includes(nombre.toUpperCase());
        });
        this.FraccionarValores(0, resultado, this.ConstanteFraccion);
      }

      if (contador != 0) {
        ThDescripcion.style.color = 'red';
      } else {
        ThDescripcion.style.color = '';
      }
    }
    if (lblFiltro.textContent === 'Identificacion') {
      let nombre = TxtFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaDirecciones.filter((elemento) => {
          return elemento.per_identificacion.includes(nombre.toUpperCase());
        });
        this.FraccionarValores(0, resultado, this.ConstanteFraccion);
      }

      if (contador != 0) {
        ThIdentificacion.style.color = 'red';
      } else {
        ThIdentificacion.style.color = '';
      }
    }
    if (lblFiltro.textContent === 'Direccion') {
      let nombre = TxtFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaDirecciones.filter((elemento) => {
          return elemento.dir_completa.includes(nombre);
        });
        this.FraccionarValores(0, resultado, this.ConstanteFraccion);
      }

      if (contador != 0) {
        ThDireccion.style.color = 'red';
      } else {
        ThDireccion.style.color = '';
      }
    }
  }

  VaciarFiltro(etiqueta: number) {
    const TxtFiltro = document.getElementById(
      'TxtFiltro' + etiqueta
    ) as HTMLInputElement;
    const ThIdentificacion = document.getElementById(
      'ThIdentificacion' + etiqueta
    ) as HTMLInputElement;
    const ThDescripcion = document.getElementById(
      'ThDescripcion' + etiqueta
    ) as HTMLInputElement;
    const ThDireccion = document.getElementById(
      'ThDireccion' + etiqueta
    ) as HTMLInputElement;
    const lblFiltro = document.getElementById(
      'lblFiltro' + etiqueta
    ) as HTMLInputElement;
    lblFiltro.textContent = '';
    ThDescripcion.style.color = '';
    ThIdentificacion.style.color = '';
    ThDireccion.style.color = '';
    TxtFiltro.disabled = true;
    TxtFiltro.value = '';
    this.FirltroPor = '';
    if (etiqueta === 0) {
      this.FraccionarValores(
        0,
        this.DatosTemporalesBusqueda,
        this.ConstanteFraccion
      );
    }
  }
}
