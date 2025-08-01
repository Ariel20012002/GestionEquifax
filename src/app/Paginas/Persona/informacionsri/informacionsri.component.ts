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
import { TipoDeTexto } from 'src/app/Control/TipoDeTexto';
import { PersonaI, InformacionSRII } from 'src/app/Modelos/response.interface';

@Component({
  selector: 'app-informacionsri',
  templateUrl: './informacionsri.component.html',
  styleUrl: './informacionsri.component.css'
})

export class InformacionsriComponent implements OnInit {

  constructor(
    private api: ApiService,
    private alerta: Alertas,
    public Fechas: Fechas,
    private cookeService: CookieService,
    public validar: TipoDeTexto
  ) {}

  ngOnInit(): void {
    this.ListarElementos(1);
    
    // Detecta cambios en el checkbox
    this.PersonaForms.get('per_esempresa')?.valueChanges.subscribe(valor => {
      this.esEmpresaSeleccionada = valor;
    });

    // Cargar valor inicial (por si ya viene del patchValue)
    this.esEmpresaSeleccionada = this.PersonaForms.get('per_esempresa')?.value;
  }

  ListaPersonas: PersonaI[] = [];
  permisos: ResultadoPermisosI = JSON.parse(localStorage.getItem('usuario')!);
  Usuario: ResultadoGestorI = this.permisos.gestor;
  Menu: ResultadoMenuI[] = this.permisos.menu;
    PaginaActual: ResultadoMenuI = this.Menu.find((elemento) => {
    return elemento.men_url === 'informacionsri';
  }) as ResultadoMenuI;
  ConstanteFraccion: number = Number(this.Usuario.usr_fraccion_datos);
  RangoDatos: number = Number(this.Usuario.usr_rango_datos);
  LecturaEscritura: number = Number(this.PaginaActual.men_lectura);
  PaginaNombre: string = this.PaginaActual.men_descripcion;
  loading: boolean = false;
  esEmpresaSeleccionada: boolean = true;

  // ****************************************** CONTROLES DE BUSQUEDA *****************************************************************  
  ParametrosDeBusqueda: Array<string> = [
    '',
    'Identificación',
    'Rep. Legal Completo',
    'Rep. Legal Incompleto',
    'Nom. Comercial Completo',
    'Nom. Comercial Incompleto',
    'Razon Social Completo',
    'Razon Social Incompleto',
    'Estado'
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

  // ****************************************** OTROS ELEMENTOS *****************************************************************
  EstadoRUC: any[] = [
    { id: 1, name: 'ACTIVO', value: 'ACTIVO' },
    { id: 2, name: 'SUSPENDIDO', value: 'SUSPENDIDO' },
    { id: 3, name: 'PASIVO', value: 'PASIVO' }
  ];

  TipoContribuyente: any[] = [
    { id: 1, name: 'SOCIEDAD', value: '1'},
    { id: 2, name: 'PERSONA NATURAL', value: '2'},
    { id: 3, name: 'OTROS', value: '3'},
  ];

  Regimen: any[] = [
    { id: 1, name: 'GENERAL', value: '1'},
    { id: 2, name: 'RIMPE', value: '2'},
  ];

  Categoria: any[] = [
    { id: 1, name: 'NEGOCIO POPULAR', value: '1'},
    { id: 2, name: 'EMPRENDEDOR', value: '2'},
  ];

  // ****************************************** LISTAR ELEMENTOS *****************************************************************
  ListaInformacionSRI: any[] = [];

  ListarElementos(num: number) {
    this.GetBusquedaPor('');
    if (num === 1) {
      this.ListaInformacionSRI = [];
      this.FraccionDatos = 0;
    }

    this.ListaInformacionSRI = [];
    this.loading = true;
    this.api
      .GetInformacionRUCFracionado(this.FraccionDatos, this.RangoDatos)
      .pipe(
        map((tracks) => {
          this.ListaInformacionSRI = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this.ListaInformacionSRI.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this.ListaInformacionSRI.length;
            this.FraccionarValores(
              0,
              this.ListaInformacionSRI,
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
    if (this.itemBusqueda.value === 'Rep. Legal Completo') {
      tipo = 2;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Rep. Legal Incompleto') {
      tipo = 3;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Nom. Comercial Completo') {
      tipo = 4;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Nom. Comercial Incompleto') {
      tipo = 5;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Razon Social Completo') {
      tipo = 6;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Razon Social Incompleto') {
      tipo = 7;
      this.GetFiltrarElemento(valor, tipo);
    }
  }
  
  GetFiltrarElemento(valor: string, tipo: number) {
    this.ListaInformacionSRI = [];
    this.loading = true;
    this.api
      .GetInformacionRUCFracionadoFiltro(valor, tipo)
      .pipe(
        map((tracks) => {
          this.ListaInformacionSRI = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this.ListaInformacionSRI.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this.ListaInformacionSRI.length;
            this.FraccionarValores(
              0,
              this.ListaInformacionSRI,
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

  InformacionSRIForms = new FormGroup({
    infosri_id: new FormControl(0, Validators.required),
    per_id: new FormControl('', Validators.required),
    infosri_actividadeconomica: new FormControl('', Validators.required),
    infosri_nombrecomercial: new FormControl(''),
    infosri_cedulareplegal: new FormControl(''),
    infosri_nombrereplegal: new FormControl(''),
    infosri_estadoruc: new FormControl('', Validators.required),
    infosri_idtipoidentificacion: new FormControl(''),
    infosri_identificacion: new FormControl(''),
    infosri_tipocontribuyente: new FormControl(''),
    infosri_regimen: new FormControl(''),
    infosri_categoria: new FormControl(''),
    infosri_fecha_act: new FormControl(this.Fechas.fecha()),
    infosri_fecha_desact: new FormControl(this.Fechas.fecha()),
    infosri_fecha_in: new FormControl(this.Fechas.fecha()),
    infosri_fecha_mod: new FormControl(this.Fechas.fecha()),
    infosri_esactivo: new FormControl(true),
  },
  // {
  //   validators: [
  //     this.validar.ValidatorTipo_Identificacion(
  //       'infosri_identificacion',
  //       'infosri_idtipoidentificacion'
  //     ),
  //   ],
  // }
  );  

  ResetInformacionSRIForms() {
    this.InformacionSRIForms.reset({
      infosri_id: 0,
      per_id: '',
      infosri_actividadeconomica: '',
      infosri_nombrecomercial: '',
      infosri_cedulareplegal: '',
      infosri_nombrereplegal: '',
      infosri_estadoruc: '',
      infosri_idtipoidentificacion: '',
      infosri_identificacion: '',
      infosri_tipocontribuyente: '',
      infosri_regimen: '',
      infosri_categoria: '',
      infosri_fecha_act: this.Fechas.fecha(),
      infosri_fecha_desact: this.Fechas.fecha(),
      infosri_fecha_in: this.Fechas.fecha(),
      infosri_fecha_mod: this.Fechas.fecha(),
      infosri_esactivo: true,
    });
  }

  ActDesControles(num: number) {
    if(num === 0) { //inactivos
      this.InformacionSRIForms.get('infosri_id')?.disable()
      this.InformacionSRIForms.get('per_id')?.disable()
      this.InformacionSRIForms.get('infosri_actividadeconomica')?.disable()
      this.InformacionSRIForms.get('infosri_nombrecomercial')?.disable()
      this.InformacionSRIForms.get('infosri_cedulareplegal')?.disable()
      this.InformacionSRIForms.get('infosri_nombrereplegal')?.disable()
      this.InformacionSRIForms.get('infosri_estadoruc')?.disable()
      this.InformacionSRIForms.get('infosri_idtipoidentificacion')?.disable()
      this.InformacionSRIForms.get('infosri_identificacion')?.disable()
      this.InformacionSRIForms.get('infosri_tipocontribuyente')?.disable()
      this.InformacionSRIForms.get('infosri_regimen')?.disable()
      this.InformacionSRIForms.get('infosri_categoria')?.disable()
      this.InformacionSRIForms.get('infosri_fecha_act')?.disable()
      this.InformacionSRIForms.get('infosri_fecha_desact')?.disable()
      this.InformacionSRIForms.get('infosri_fecha_in')?.disable()
      this.InformacionSRIForms.get('infosri_fecha_mod')?.disable()
      this.InformacionSRIForms.get('infosri_esactivo')?.disable()
      this.PersonaConsultaForms.get('per_identificacion')?.disable();
      this.PersonaConsultaForms.get('per_nombrecompleto')?.disable();
    }
    if(num === 1) { //activos
      this.InformacionSRIForms.get('infosri_id')?.enable()
      this.InformacionSRIForms.get('per_id')?.enable()
      this.InformacionSRIForms.get('infosri_actividadeconomica')?.enable()
      this.InformacionSRIForms.get('infosri_nombrecomercial')?.enable()
      this.InformacionSRIForms.get('infosri_cedulareplegal')?.enable()
      this.InformacionSRIForms.get('infosri_nombrereplegal')?.enable()
      this.InformacionSRIForms.get('infosri_estadoruc')?.enable()
      this.InformacionSRIForms.get('infosri_idtipoidentificacion')?.enable()
      this.InformacionSRIForms.get('infosri_identificacion')?.enable()
      this.InformacionSRIForms.get('infosri_tipocontribuyente')?.enable()
      this.InformacionSRIForms.get('infosri_regimen')?.enable()
      this.InformacionSRIForms.get('infosri_categoria')?.enable()
      this.InformacionSRIForms.get('infosri_fecha_act')?.enable()
      this.InformacionSRIForms.get('infosri_fecha_desact')?.enable()
      this.InformacionSRIForms.get('infosri_fecha_in')?.enable()
      this.InformacionSRIForms.get('infosri_fecha_mod')?.enable()
      this.InformacionSRIForms.get('infosri_esactivo')?.enable()
      this.BusquedaCedulaForms.get('per_identificacion')?.enable();
    }
    if(num === 2) { //edicion
      this.InformacionSRIForms.get('per_id')?.enable()
      this.InformacionSRIForms.get('infosri_actividadeconomica')?.enable()
      this.InformacionSRIForms.get('infosri_nombrecomercial')?.enable()
      this.InformacionSRIForms.get('infosri_cedulareplegal')?.enable()
      this.InformacionSRIForms.get('infosri_nombrereplegal')?.enable()
      this.InformacionSRIForms.get('infosri_estadoruc')?.enable()
      this.InformacionSRIForms.get('infosri_idtipoidentificacion')?.enable()
      this.InformacionSRIForms.get('infosri_identificacion')?.enable()
      this.InformacionSRIForms.get('infosri_tipocontribuyente')?.enable()
      this.InformacionSRIForms.get('infosri_regimen')?.enable()
      this.InformacionSRIForms.get('infosri_categoria')?.enable()
      this.InformacionSRIForms.get('infosri_esactivo')?.enable()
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
    datos.per_id = Number(datos.per_id);
    datos.infosri_idtipoidentificacion = Number(datos.infosri_idtipoidentificacion);
    datos.infosri_tipocontribuyente = Number(datos.infosri_tipocontribuyente); 
    datos.infosri_regimen = Number(datos.infosri_regimen); 
    datos.infosri_categoria = Number(datos.infosri_categoria); 
    datos.infosri_esactivo = datos.infosri_esactivo.toString() === 'true' ? '1' : '0';
    if (this.TituloFormulario === 'Editar') {
      this.api
        .PutInformacionSRI(datos)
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
        .PostInformacionSRI(datos)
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
  ActualizaEstado(elemento: InformacionSRII) {
    elemento.infosri_esactivo = (elemento.infosri_esactivo == '1' ? 0 : 1).toString();
    this.api.PutInformacionSRI(elemento).subscribe((x) => this.ListarElementos(1));
  }

  EliminarElemento(elemento: InformacionSRII) {
    this.alerta.EliminarRegistro().then((confirmado) => {
      if (confirmado) {
        elemento.infosri_esactivo = '3';
        this.api.PutInformacionSRI(elemento).subscribe((x) => {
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

    this.InformacionSRIForms.patchValue({
      infosri_id: datos.infosri_id,
      per_id: datos.per_id,
      infosri_actividadeconomica: datos.infosri_actividadeconomica,
      infosri_nombrecomercial: datos.infosri_nombrecomercial,
      infosri_cedulareplegal: datos.infosri_cedulareplegal,
      infosri_nombrereplegal: datos.infosri_nombrereplegal,
      infosri_estadoruc: datos.infosri_estadoruc ? datos.infosri_estadoruc : '',
      infosri_idtipoidentificacion: datos.infosri_idtipoidentificacion ? datos.infosri_idtipoidentificacion : '',
      infosri_identificacion: datos.infosri_identificacion,
      infosri_tipocontribuyente: datos.infosri_tipocontribuyente ? datos.infosri_tipocontribuyente : '',
      infosri_regimen: datos.infosri_regimen ? datos.infosri_regimen : '',
      infosri_categoria: datos.infosri_categoria ? datos.infosri_categoria : '',
      infosri_fecha_act: this.Fechas.fechaFormato(datos.infosri_fecha_act),
      infosri_fecha_desact: this.Fechas.fechaFormato(datos.infosri_fecha_desact),
      infosri_fecha_in: this.Fechas.fechaFormato(datos.infosri_fecha_in),
      infosri_fecha_mod: this.Fechas.fechaFormato(datos.infosri_fecha_mod),
      infosri_esactivo: datos.infosri_esactivo === '1' ? true : false,
    });

    if (num != 1) {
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
              this.InformacionSRIForms.get('per_id')?.patchValue(datos.per_id);
              this.InformacionSRIForms.get('infosri_identificacion')?.patchValue(datos.per_identificacion);
              this.InformacionSRIForms.get('infosri_idtipoidentificacion')?.patchValue(datos.per_idtipodeidentificacion);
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
      this.InformacionSRIForms.patchValue({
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

  ////////////////////////////////////////  CLIENTE   ////////////////////////////////////////////////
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

  ModoVistaPersona: boolean = false;
  PersonaForms = new FormGroup({
    per_id: new FormControl(0, Validators.required),
    per_identificacion: new FormControl('', Validators.required),
    per_nombrecompleto: new FormControl('', Validators.required),
    per_fechanacimiento: new FormControl(this.Fechas.fecha()),
    per_genero: new FormControl(''),
    per_idtipodeidentificacion: new FormControl(''),
    per_idestadocivil: new FormControl(''),
    per_esempresa: new FormControl(true),
    per_descripcion: new FormControl(''),
    per_fecha_act: new FormControl(this.Fechas.fecha()),
    per_fecha_desact: new FormControl(this.Fechas.fecha()),
    per_fecha_in: new FormControl(this.Fechas.fecha()),
    per_fecha_mod: new FormControl(this.Fechas.fecha()),
    per_fecha_creacion: new FormControl(this.Fechas.fecha()),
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
      per_fechanacimiento:'',
      per_idtipodeidentificacion: '',
      per_genero: '',
      per_idestadocivil: '',
      per_descripcion: '',
      per_esempresa: true,
      per_fecha_act: this.Fechas.fecha(),
      per_fecha_desact: this.Fechas.fecha(),
      per_fecha_in: this.Fechas.fecha(),
      per_fecha_mod: this.Fechas.fecha(),
      per_fecha_creacion: '',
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
    this.PersonaForms.get('per_fecha_creacion')?.disable()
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
      per_fecha_creacion: this.Fechas.fechaCortaFormato(
        this.PersonaSeleccionado!.per_fecha_creacion
      ),
      per_esactivo: this.PersonaSeleccionado!.per_esactivo === '1' ? true : false
    });
    this.esEmpresaSeleccionada = this.PersonaForms.get('per_esempresa')?.value;
  }  

  AbrirModalPersona() {
    this.InformacionSRIForms.patchValue({ per_id: '' });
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
    this.PersonaForms.get('per_fecha_creacion')?.enable()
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
    if (this.esEmpresaSeleccionada) {
      datos.per_genero = '3';           // No responder
      datos.per_idestadocivil = '6';    // No especificado
      datos.per_fallecido = '2';        // Código especial
    } else {
      datos.per_genero = datos.per_genero[0];              
      datos.per_idestadocivil = datos.per_idestadocivil[0]; 
      datos.per_fallecido = datos.per_fallecido.toString() === 'true' ? '1' : '0';
    }

    datos.per_fechanacimiento = datos.per_fechanacimiento == '' ? minDate : datos.per_fechanacimiento;
    datos.per_idtipodeidentificacion = Number(datos.per_idtipodeidentificacion);
    datos.per_fecha_creacion = datos.per_fecha_creacion == '' ? minDate : datos.per_fecha_creacion;
    datos.per_esactivo = datos.per_esactivo.toString() === 'true' ? '1' : '0';
    datos.per_esempresa = datos.per_esempresa.toString() === 'true' ? '1' : '0';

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

  // ****************************************** ENCERAR COMPONENTES *****************************************************************
  EncerarComponentes() {
    this.Persona.patchValue(0);
    this.PersonaSeleccionado = null;
    this.ClienteInf.patchValue('');
    this.ResetBusquedaCedulaForms();
    this.ResetPersonaConsultaForms();
    this.ResetInformacionSRIForms();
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
    const ThIdentificacion = document.getElementById(
      'ThIdentificacion' + etiqueta
    ) as HTMLInputElement;
    const ThRazonSocial = document.getElementById(
      'ThRazonSocial' + etiqueta
    ) as HTMLInputElement;
    const ThNombreComercial = document.getElementById(
      'ThNombreComercial' + etiqueta
    ) as HTMLInputElement;
    const ThRepresentanteLegal = document.getElementById(
      'ThRepresentanteLegal' + etiqueta
    ) as HTMLInputElement;

    const lblFiltro = document.getElementById(
      'lblFiltro' + etiqueta
    ) as HTMLInputElement;
    lblFiltro.textContent = filtro;
    ThIdentificacion.style.color = '';
    ThRazonSocial.style.color = '';
    ThNombreComercial.style.color = '';
    ThRepresentanteLegal.style.color = '';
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
    lblFiltro.textContent != 'Informacion'
      ? (TxtFiltro.value = TxtFiltro.value!.toUpperCase())
      : (TxtFiltro.value = TxtFiltro.value!);
    const ThIdentificacion = document.getElementById(
      'ThIdentificacion' + etiqueta
    ) as HTMLInputElement;
    const ThRazonSocial = document.getElementById(
      'ThRazonSocial' + etiqueta
    ) as HTMLInputElement;
    const ThNombreComercial = document.getElementById(
      'ThNombreComercial' + etiqueta
    ) as HTMLInputElement;
    const ThRepresentanteLegal = document.getElementById(
      'ThRepresentanteLegal' + etiqueta
    ) as HTMLInputElement;

    if (lblFiltro.textContent === 'Identificacion') {
      let nombre = TxtFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaInformacionSRI.filter((elemento) => {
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

    if (lblFiltro.textContent === 'Razon Social') {
      let nombre = TxtFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaInformacionSRI.filter((elemento) => {
          return elemento.per_nombrecompleto.includes(nombre.toUpperCase());
        });
        this.FraccionarValores(0, resultado, this.ConstanteFraccion);
      }

      if (contador != 0) {
        ThRazonSocial.style.color = 'red';
      } else {
        ThRazonSocial.style.color = '';
      }
    }

    if (lblFiltro.textContent === 'Nombre Comercial') {
      let nombre = TxtFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaInformacionSRI.filter((elemento) => {
          return elemento.infosri_nombrecomercial.includes(nombre.toUpperCase());
        });
        this.FraccionarValores(0, resultado, this.ConstanteFraccion);
      }

      if (contador != 0) {
        ThNombreComercial.style.color = 'red';
      } else {
        ThNombreComercial.style.color = '';
      }
    }

    if (lblFiltro.textContent === 'Representante Legal') {
      let nombre = TxtFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaInformacionSRI.filter((elemento) => {
          return elemento.infosri_nombrereplegal.includes(nombre);
        });
        this.FraccionarValores(0, resultado, this.ConstanteFraccion);
      }

      if (contador != 0) {
        ThRepresentanteLegal.style.color = 'red';
      } else {
        ThRepresentanteLegal.style.color = '';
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
    const ThRazonSocial = document.getElementById(
      'ThRazonSocial' + etiqueta
    ) as HTMLInputElement;
    const ThNombreComercial = document.getElementById(
      'ThNombreComercial' + etiqueta
    ) as HTMLInputElement;
    const ThRepresentanteLegal = document.getElementById(
      'ThRepresentanteLegal' + etiqueta
    ) as HTMLInputElement;
    const lblFiltro = document.getElementById(
      'lblFiltro' + etiqueta
    ) as HTMLInputElement;
    lblFiltro.textContent = '';
    ThIdentificacion.style.color = '';
    ThRazonSocial.style.color = '';
    ThNombreComercial.style.color = '';
    ThRepresentanteLegal.style.color = '';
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
