import { Component, OnInit } from '@angular/core';
import { FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { CookieService } from 'ngx-cookie-service';
import { catchError, forkJoin, map, min, of } from 'rxjs';
import { Alertas } from 'src/app/Control/Alerts';
import { Fechas } from 'src/app/Control/Fechas';
import { TipoDeTexto } from 'src/app/Control/TipoDeTexto';
import { ApiService } from 'src/app/service/api.service';
import { ResultadoGestorI, ResultadoMenuI, ResultadoPermisosI } from 'src/app/Modelos/login.interface';
import { ContratoI, CorreoI, PersonaI, TelefonoI, Tipo_CorreoI, Tipo_LeadI } from 'src/app/Modelos/response.interface';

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
    public validar: TipoDeTexto
  ) {}

  ngOnInit(): void {
    this.ListarElementos(1);
    this.ListarPersonas()
    this.ListarTipoCorreos();
     this.ContratoForms.get('per_id')?.valueChanges.subscribe((per_id) => {
    if (per_id) {
      this.CargarDatosPersona(per_id);  // llama al método con el id de la persona
    }
  });

  }

 cambiarPestana(pestana: string) {
    this.pestanaActiva = pestana;
    this.resetSeleccionados();
  }

  get telefonosFormArray(): FormArray {
    return this.ContratoForms.get('telefonos') as FormArray;
  }

  get correosFormArray(): FormArray {
    return this.ContratoForms.get('correos') as FormArray;
  }

obtenerSeleccionadosC() {
  this.resultado = this.pestanaActiva === 'telefonos' ?
    this.ListaTelefonos
      .filter((_, i) => this.telefonosFormArray.at(i).value.seleccionado)
      .map(t => t.telf_numero)
      .join(', ')
    :
    this.ListaCorreos
      .filter((_, i) => this.correosFormArray.at(i).value.seleccionado)
      .map(c => c.cor_mail)
      .join(', ');
}
 ExpertosCalificacion: any[] = [
    { id: 1, name: 'Experto nivel 1', value:'1'},
    { id: 2, name: 'Experto nivel 2', value:'2'},
    { id: 3, name: 'Experto nivel 3', value:'3'},
  ];
  ListaContrato: CorreoI[] = [];
  ListaPersonas:PersonaI[]=[];
  ListaTipos:Tipo_LeadI[]=[];
  ListaTelefonos:TelefonoI[]=[];
  ListaCorreos:CorreoI[]=[];
  permisos: ResultadoPermisosI = JSON.parse(localStorage.getItem('usuario')!);
  Usuario: ResultadoGestorI = this.permisos.gestor;  
  MenuAcceso: ResultadoMenuI[] = this.permisos.menu;  
  PaginaActual: ResultadoMenuI = this.MenuAcceso.find((elemento) => {
    return elemento.men_url === 'contrato';
  }) as ResultadoMenuI;

  ConstanteFraccion: number = Number(this.Usuario.usr_fraccion_datos);
  RangoDatos: number = Number(this.Usuario.usr_rango_datos);
  LecturaEscritura: number = Number(this.PaginaActual.men_lectura);

  PaginaNombre: string = this.PaginaActual.men_descripcion;
  loading: boolean = false;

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
  
  // ****************************************** LISTAR ELEMENTOS *****************************************************************
  
  FraccionDatos: number = 0;
  ContadorDatosGeneral: number = 0;

  ListarElementos(num: number) {
    this.GetBusquedaPor('');
    if (num === 1) {
      this. ListaContrato = [];
      this.FraccionDatos = 0;
    }

    this.ListaContrato = [];
    this.loading = true;
    let listadoObjeto:any[] = [];
    this.api
      .GetContratoFracionado(this.FraccionDatos, this.RangoDatos)
      .pipe(
        map((tracks) => {
          this. ListaContrato = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this. ListaContrato.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this. ListaContrato.length;
            this.FraccionarValores(
              this. ListaContrato,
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

  ListarTipoCorreos()
  {
      this.ListaTipos = [];
      this.api
      .GetTipo_LeadFracionado(this.FraccionDatos, this.RangoDatos)
      .pipe(
      map((tracks) => {
        this. ListaTipos = tracks['data'];
        if (this. ListaTipos.length === 0) {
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

  ListarPersonas()
  {
    this. ListaPersonas = [];
        this.api
        .GetPersonaFracionado(this.FraccionDatos, this.RangoDatos)
        .pipe(
        map((tracks) => {
          this. ListaPersonas = tracks['data'];
          if (this. ListaPersonas.length === 0) {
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
  FiltrarElemento() {
    const valor: any = this.txtBusqueda.value?.toString();
    let tipo: number;
    if (this.itemBusqueda.value === 'Estado') {
      tipo = 0;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Identificacion') {
      tipo = 1;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Nombre') {
      tipo = 2;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Nombre Incompleto') {
      tipo = 3;
      this.GetFiltrarElemento(valor, tipo);
    }
  }

  GetFiltrarElemento(valor: string, tipo: number){
    this.ListaContrato = [];
    this.loading = true;

   this.api
      .GetTipo_TelefonoFracionadoFiltro(valor, tipo)
      .pipe(
        map((tracks) => {
          this.ListaContrato = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this.ListaContrato.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this.ListaContrato.length;
            this.FraccionarValores(
              this.ListaContrato,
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
  resultado: string = '';
  pestanaActiva: string = 'telefonos';

  /************************************** AGREGAR ELEMENTO  ******************************************************** */
  TituloFormulario = '';
  ContratoForms = new FormGroup({
    cont_id: new FormControl( 0, Validators.required),
    per_id: new FormControl(0, Validators.required),
    tpl_id: new FormControl(0, Validators.required),
    cont_contactos: new FormControl('', Validators.required),
    cont_correos: new FormControl(''),
    cont_direccion: new FormControl(''),
    cont_expertenecalificacion: new FormControl(0),
    cont_formapago: new FormControl(''),
    cont_gestorquegenera: new FormControl(''),
    cont_monto: new FormControl(''),
    cont_razonsocial: new FormControl(''),
    cont_referencia: new FormControl(''),
    cont_ruc: new FormControl(''),
    cont_tipoplan: new FormControl(''),
    cont_idgestion: new FormControl(0),
    cont_fecha_act: new FormControl(this.Fechas.fecha()),
    cont_fecha_desact: new FormControl(this.Fechas.fecha()),
    cont_fecha_in: new FormControl(this.Fechas.fecha()),
    cont_fecha_mod: new FormControl(this.Fechas.fecha()),
    cont_esactivo: new FormControl(true),
    correos:new FormArray([]),
    telefonos:new FormArray([])
  });
  ResetContratoForms() {
    this.ContratoForms.reset({
      cont_id:0,
      per_id:0,
      tpl_id:0,
      cont_contactos:'',
      cont_correos:'',
      cont_direccion:'',
      cont_expertenecalificacion:0,
      cont_formapago:'',
      cont_gestorquegenera:'',
      cont_monto:'',
      cont_razonsocial:'',
      cont_referencia:'',
      cont_ruc:'',
      cont_tipoplan:'',
      cont_idgestion:0,
      cont_fecha_act:this.Fechas.fecha(),
      cont_fecha_desact:this.Fechas.fecha(),
      cont_fecha_in:this.Fechas.fecha(),
      cont_fecha_mod:this.Fechas.fecha(),
      cont_esactivo:true
    });
  }

  ActDesControles(num:number){
    if(num === 0){ //inactivos
      this.ContratoForms.get('cont_id')?.disable()
      this.ContratoForms.get('per_id')?.disable()
      this.ContratoForms.get('tpl_id')?.disable()
      this.ContratoForms.get('cont_contactos')?.disable()
      this.ContratoForms.get('cont_correos')?.disable()
      this.ContratoForms.get('cont_direccion')?.disable()
      this.ContratoForms.get('cont_expertenecalificacion')?.disable()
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
    if(num === 1){ //activos
      this.ContratoForms.get('cont_id')?.enable()
      this.ContratoForms.get('per_id')?.enable()
      this.ContratoForms.get('tpl_id')?.enable()
      this.ContratoForms.get('cont_contactos')?.enable()
      this.ContratoForms.get('cont_correos')?.enable()
      this.ContratoForms.get('cont_direccion')?.enable()
      this.ContratoForms.get('cont_expertenecalificacion')?.enable()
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
    }
    if(num === 2){ //edicion
     this.ContratoForms.get('per_id')?.enable()
      this.ContratoForms.get('tpl_id')?.enable()
      this.ContratoForms.get('cont_contactos')?.enable()
      this.ContratoForms.get('cont_correos')?.enable()
      this.ContratoForms.get('cont_direccion')?.enable()
      this.ContratoForms.get('cont_expertenecalificacion')?.enable()
      this.ContratoForms.get('cont_formapago')?.enable()
      this.ContratoForms.get('cont_gestorquegenera')?.enable()
      this.ContratoForms.get('cont_monto')?.enable()
      this.ContratoForms.get('cont_razonsocial')?.enable()
      this.ContratoForms.get('cont_referencia')?.enable()
      this.ContratoForms.get('cont_ruc')?.enable()
      this.ContratoForms.get('cont_monto')?.enable()
      this.ContratoForms.get('cont_tipoplan')?.enable()
      this.ContratoForms.get('cont_esactivo')?.enable()
    }
  }

  AgregarEditarElemento(num: number) {
    if (num === 1) {
      this.ActDesControles(0);
      this.TituloFormulario = 'Agregar';
      this.ActDesControles(2)
    }
    if (num === 2) {
      this.ActDesControles(0);
      this.TituloFormulario = 'Editar';
      this.ActDesControles(2)
      
    }
    if (num === 3) {
      this.TituloFormulario = 'Visualizar';
      this.ActDesControles(0)
    }
   
  }

  CerrarAgregarEditarElemento() {
      this.EncerarComponentes();
  }

  GuardarObjeto(datos:any) {
    console.log(datos)
    datos.per_id=Number(datos.per_id);
    datos.corr_tip_id=Number(datos.corr_tip_id);
    datos.cor_esactivo =datos.cor_esactivo.toString() === 'true' ? '1' : '0';
    datos.cor_predeterminado=datos.cor_predeterminado.toString() === 'true' ? '1' : '0';
    if (this.TituloFormulario === 'Editar') {
      this.api
        .PutContrato(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if(exito == 1){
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
            if(exito == 1){
              this.ListarElementos(1);
              this.CerrarAgregarEditarElemento();
              this.EncerarComponentes();
              this.TextoFiltro.patchValue('');
              this.alerta.RegistroAgregado();
            }
            else{
              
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

  EliminarElemento(elemento:CorreoI) {
    this.alerta.EliminarRegistro().then((confirmado) => {
      if (confirmado) {
        elemento.cor_esactivo = '3';
        this.api.PutCorreo(elemento).subscribe((x) => {
          this.ListarElementos(1);
          this.alerta.RegistroEliminado();
        });
      }
    });
  }

  CargarElemento(datos: any, num: number) {
    console.log(datos);
    this.ContratoForms.patchValue({
      cont_id:datos.cont_id,
      per_id:datos.per_id,
      tpl_id:datos.tpl_id,
      cont_contactos:datos.cont_contactos,
      cont_correos:datos.cont_correos,
      cont_direccion:datos.cont_direccion,
      cont_expertenecalificacion:datos.cont_expertenecalificacion,
      cont_formapago:datos.cont_formapago,
      cont_gestorquegenera:datos.cont_gestorquegenera,
      cont_monto:datos.cont_monto,
      cont_razonsocial:datos.cont_razonsocial,
      cont_referencia:datos.cont_referencia,
      cont_ruc:datos.cont_ruc,
      cont_tipoplan:datos.cont_tipoplan,
      cont_idgestion:datos.cont_idgestion,
      cont_fecha_act:this.Fechas.fechaFormato(datos.cont_fecha_act),
      cont_fecha_desact:this.Fechas.fechaFormato(datos.cont_fecha_desact),
      cont_fecha_in:this.Fechas.fechaFormato(datos.cont_fecha_in),
      cont_fecha_mod:this.Fechas.fechaFormato(datos.cont_fecha_mod),
      cont_esactivo:datos.cont_esactivo === '1' ? true : false
    });

    this.AgregarEditarElemento(num);
  }

  // ****************************************** ENCERAR COMPONENTES *****************************************************************
  EncerarComponentes() {
    // this.UsuarioVista = null;
    this.ResetContratoForms();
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
      this.ListarElementos(2);
    }
    this.InicioPaginacion = this.InicioPaginacion + this.RangoPaginacion;
    this.FinalPaginacion = this.FinalPaginacion + this.RangoPaginacion;
    this.FraccionarValores();
  }
  BtnPreviousUser(rango?: number) {
    if (rango != null) {
      this.FraccionDatos = this.FraccionDatos - this.RangoDatos;
      this.ListarElementos(2);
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
    if (this.FirltroPor === 'Identificacion') {
      let nombre = this.TextoFiltro.value!;
      if (num === 0) {
        const resultado = this. ListaContrato.filter((elemento) => {
          return elemento.cor_descripcion.includes(nombre.toUpperCase());
        });
        this.FraccionarValores(resultado, this.ConstanteFraccion);
      }
      if (contador != 0) {
        ThIdentificacion.style.color = 'red';
      } else {
        ThIdentificacion.style.color = '';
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
    ThIdentificacion.style.color = '';
    inputElement.disabled = true;
    this.FirltroPor = '';
    this.TextoFiltro.patchValue('');
    this.FraccionarValores(
      this.DatosTemporalesBusqueda,
      this.ConstanteFraccion
    );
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
    this.ListaTelefonos = telefonos['data'];
    this.ListaCorreos = correos['data'];
    this.telefonosFormArray.clear();
    this.ListaTelefonos.forEach(() => 
    this.telefonosFormArray.push(
    new FormGroup({ seleccionado: new FormControl(false) })
  )
);
    this.correosFormArray.clear();
this.ListaCorreos.forEach(() => 
  this.correosFormArray.push(
    new FormGroup({ seleccionado: new FormControl(false) })
  )
);
    console.log(this.ListaTelefonos);
    console.log(this.ListaCorreos);
    this.loading = false;
  });
}
get telefonos(): FormArray {
  return this.ContratoForms.get('telefonos') as FormArray;
}
get correos(): FormArray {
  return this.ContratoForms.get('correos') as FormArray;
}
resetSeleccionados() {
  if(this.pestanaActiva==='telefonos')
    {
          this.correosFormArray.controls.forEach(control => {
        control.get('seleccionado')?.setValue(false);
      });
    }
  this.telefonosFormArray.controls.forEach(control => {
    control.get('seleccionado')?.setValue(false);
  });

 

}
}
