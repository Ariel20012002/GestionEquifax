import { Component, Injectable, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { catchError, map } from 'rxjs';
import { Alertas } from 'src/app/Control/Alerts';
import { Fechas } from 'src/app/Control/Fechas';
import { ResultadoGestorI, ResultadoMenuI, ResultadoPermisosI } from 'src/app/Modelos/login.interface';
import { Cliente_ContratoI, EstadoI, EstadoSeguimientoI, GestorI, Tipo_CorreoI, Tipo_ServicioI, Tipo_TelefonoI } from 'src/app/Modelos/response.interface';
import { ApiService } from 'src/app/service/api.service';


@Component({
  selector: 'app-clientecontrato',
  templateUrl: './clientecontrato.component.html',
  styleUrl: './clientecontrato.component.css'
})
export class ClientecontratoComponent implements OnInit {
  constructor(
    private api: ApiService, 
    private alerta: Alertas, 
    public Fechas: Fechas,
    private router: Router,
    private route: ActivatedRoute,

  ) {}

  ngOnInit(): void {
        const contid = this.route.snapshot.paramMap.get('contid');
        const gesidg=this.route.snapshot.paramMap.get('gesidg');
        if(contid)
        {
          this.TituloFormulario='Agregar'
          this.ListarEstadoSeguimientos();
          this.ListarGestores();
            this.ClienteCForms.get('cont_id')?.patchValue(Number(contid));
            this.ClienteCForms.get('clicon_entrega_documentos_gestor')?.patchValue(Number(gesidg));
            this.ClienteCForms.get('clicon_entrega_documentos_coordinador')?.patchValue(Number(this.Usuario.ges_id));

        }else
        {
                this.TituloFormulario = '';
                this.ListarElementos(1);
        }
  }

  permisos: ResultadoPermisosI = JSON.parse(localStorage.getItem('usuario')!);
  Usuario: ResultadoGestorI = this.permisos.gestor;  
  MenuAcceso: ResultadoMenuI[] = this.permisos.menu;  
  PaginaActual: ResultadoMenuI = this.MenuAcceso.find((elemento) => {
    return elemento.men_url === 'clientecontrato';
  }) as ResultadoMenuI;

  ConstanteFraccion: number = Number(this.Usuario.usr_fraccion_datos);
  RangoDatos: number = Number(this.Usuario.usr_rango_datos);
  LecturaEscritura: number = Number(this.PaginaActual.men_lectura);

  PaginaNombre: string = this.PaginaActual.men_descripcion;
  loading: boolean = false;

   // ****************************************** CONTROLES DE BUSQUEDA *****************************************************************
  ParametrosDeBusqueda: Array<string> = [
    '',
    'Descripción',
    'Descripción Incompleta',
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
  ListaClienteC: Cliente_ContratoI[] = [];
  FraccionDatos: number = 0;
  ContadorDatosGeneral: number = 0;

  ListarElementos(num: number) {
    this.GetBusquedaPor('');
    if (num === 1) {
      this.ListaClienteC = [];
      this.FraccionDatos = 0;
    }

    this.ListaClienteC = [];
    this.loading = true;
    let listadoObjeto:any[] = [];
    this.api
      .GetClienteContratoFracionado(this.FraccionDatos, this.RangoDatos)
      .pipe(
        map((tracks) => {
          this.ListaClienteC = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this.ListaClienteC.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this.ListaClienteC.length;
            this.FraccionarValores(
              this.ListaClienteC,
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
    if (this.itemBusqueda.value === 'Descripción') {
      tipo = 1;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Descripción Incompleta') {
      tipo = 3;
      this.GetFiltrarElemento(valor, tipo);
    }
  }

  GetFiltrarElemento(valor: string, tipo: number){
    this.ListaClienteC = [];
    this.loading = true;

    this.api
      .GetClienteContratoFracionadoFiltro(valor, tipo)
      .pipe(
        map((tracks) => {
          this.ListaClienteC = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this.ListaClienteC.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this.ListaClienteC.length;
            this.FraccionarValores(
              this.ListaClienteC,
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
ListaEstadoS: EstadoSeguimientoI[] = [];
ListarEstadoSeguimientos()
  {
      this.ListaEstadoS = [];
      this.api
      .GetEstado_SeguimientoFracionado(this.FraccionDatos, this.RangoDatos)
      .pipe(
      map((tracks) => {
        this.ListaEstadoS = tracks['data'];
        if (this.ListaEstadoS.length === 0) {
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
    ListaGestor:GestorI[]=[];
  
  ListarGestores()
  {
    this.ListaGestor = [];
        this.api
        .GetGestoresFracionado2(this.FraccionDatos, this.RangoDatos)
        .pipe(
        map((tracks) => {
          this.ListaGestor = tracks['data'];
          if (this. ListaGestor.length === 0) {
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


  /************************************** AGREGAR ELEMENTO  ******************************************************** */
  TituloFormulario = '';
  ClienteCForms = new FormGroup({
     cli_con_id: new FormControl(0, Validators.required),
     cont_id: new FormControl(0, Validators.required),
     ests_id: new FormControl(null, Validators.required),
     clicon_entrega_documentos_gestor: new FormControl(0, Validators.required),
     clicon_entrega_documentos_coordinador: new FormControl(0, Validators.required),
     clicon_fecha_act: new FormControl(this.Fechas.fecha()),
     clicon_fecha_desact: new FormControl(this.Fechas.fecha()),
     clicon_fecha_in: new FormControl(this.Fechas.fecha()),
     clicon_fecha_mod: new FormControl(this.Fechas.fecha()),
     clicon_esactivo: new FormControl(true),
  });

  ResetClienteCForms() {
    this.ClienteCForms.reset({
       cli_con_id: 0,
       cont_id: 0,
       ests_id: 0,
       clicon_entrega_documentos_gestor: 0,
       clicon_entrega_documentos_coordinador:0,
       clicon_fecha_act: this.Fechas.fecha(),
       clicon_fecha_desact: this.Fechas.fecha(),
       clicon_fecha_in: this.Fechas.fecha(),
       clicon_fecha_mod: this.Fechas.fecha(),
       clicon_esactivo: true
    });
  }

  ActDesControles(num:number){
    if(num === 0){ //inactivos
      this.ClienteCForms.get('cli_con_id')?.disable()
      this.ClienteCForms.get('cont_id')?.disable()
      this.ClienteCForms.get('ests_id')?.disable()
      this.ClienteCForms.get('clicon_entrega_documentos_gestor')?.disable()
      this.ClienteCForms.get('clicon_entrega_documentos_coordinador')?.disable()
      this.ClienteCForms.get('clicon_fecha_act')?.disable()
      this.ClienteCForms.get('clicon_fecha_desact')?.disable()
      this.ClienteCForms.get('clicon_fecha_in')?.disable()
      this.ClienteCForms.get('clicon_fecha_mod')?.disable()
      this.ClienteCForms.get('clicon_esactivo')?.disable()
    }
    if(num === 1){ //activos
     this.ClienteCForms.get('cli_con_id')?.enable()
      this.ClienteCForms.get('cont_id')?.enable()
      this.ClienteCForms.get('ests_id')?.enable()
      this.ClienteCForms.get('clicon_entrega_documentos_gestor')?.enable()
      this.ClienteCForms.get('clicon_entrega_documentos_coordinador')?.enable()
      this.ClienteCForms.get('clicon_fecha_act')?.enable()
      this.ClienteCForms.get('clicon_fecha_desact')?.enable()
      this.ClienteCForms.get('clicon_fecha_in')?.enable()
      this.ClienteCForms.get('clicon_fecha_mod')?.enable()
      this.ClienteCForms.get('clicon_esactivo')?.enable()
    }
    if(num === 2){ //edicion
      this.ClienteCForms.get('cli_con_id')?.enable()
      this.ClienteCForms.get('cont_id')?.enable()
      this.ClienteCForms.get('ests_id')?.enable()
      this.ClienteCForms.get('clicon_entrega_documentos_gestor')?.enable()
      this.ClienteCForms.get('clicon_entrega_documentos_coordinador')?.enable()
      this.ClienteCForms.get('clicon_esactivo')?.enable()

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
    datos.ests_id=Number(datos.ests_id);
    datos.clicon_entrega_documentos_coordinador=datos.clicon_entrega_documentos_coordinador.toString();
    datos.clicon_entrega_documentos_gestor=datos.clicon_entrega_documentos_gestor.toString();
    datos.clicon_esactivo =datos.clicon_esactivo.toString()=== "true" ? '1' : '0';
    if (this.TituloFormulario === 'Editar') {
      this.api
        .PutClienteContrato(datos)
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
    } else {      
      this.api
        .PostClienteContrato(datos)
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
  ActualizaEstado(elemento: Tipo_TelefonoI) {
    elemento. tiptelf_esactivo = (
      elemento. tiptelf_esactivo == '1' ? 0 : 1
    ).toString();
    this.api.PutTipo_Telefono(elemento).subscribe((x) => this.ListarElementos(1));
  }
  EliminarElemento(elemento: Tipo_TelefonoI) {
    this.alerta.EliminarRegistro().then((confirmado) => {
      if (confirmado) {
        elemento. tiptelf_esactivo = '3';
        this.api.PutTipo_Telefono(elemento).subscribe((x) => {
          this.ListarElementos(1);
          this.alerta.RegistroEliminado();
        });
      }
    });
  }
  CargarElemento(datos: any, num: number) {
    this.ClienteCForms.patchValue({
       cli_con_id: datos.cli_con_id,
       cont_id: datos.cont_id,
       ests_id: datos.ests_id,
       clicon_entrega_documentos_gestor: datos.clicon_entrega_documentos_gestor,
       clicon_entrega_documentos_coordinador: datos.clicon_entrega_documentos_coordinador,
       clicon_fecha_act: this.Fechas.fechaFormato(datos.clicon_fecha_act),
       clicon_fecha_desact: this.Fechas.fechaFormato(datos.clicon_fecha_desact),
       clicon_fecha_in: this.Fechas.fechaFormato(datos.clicon_fecha_in),
       clicon_fecha_mod: this.Fechas.fechaFormato(datos.clicon_fecha_mod),
       clicon_esactivo: datos. clicon_esactivo === '1' ? true : false,
    });

    this.AgregarEditarElemento(num);
  }

  // ****************************************** ENCERAR COMPONENTES *****************************************************************
  EncerarComponentes() {
    // this.UsuarioVista = null;
    this.ResetClienteCForms();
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
    const ThDescripcion = document.getElementById(
      'ThDescripcion'
    ) as HTMLInputElement;

    ThDescripcion.style.color = '';
    inputElement.disabled = false;
    inputElement.focus();
  }
  FiltrarLista(num: number) {
    const contador = this.TextoFiltro.value!.trim().length!;
    this.EncerarVariablesPaginacion();
    this.TextoFiltro.patchValue(this.TextoFiltro.value!.toUpperCase());
    const ThDescripcion = document.getElementById(
      'ThDescripcion'
    ) as HTMLInputElement;
    if (this.FirltroPor === 'Descripcion') {
      let nombre = this.TextoFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaClienteC.filter((elemento) => {
          return elemento.clicon_entrega_documentos_gestor.includes(nombre.toUpperCase());
        });
        this.FraccionarValores(resultado, this.ConstanteFraccion);
      }

      if (contador != 0) {
        ThDescripcion.style.color = 'red';
      } else {
        ThDescripcion.style.color = '';
      }
    }
  }

  VaciarFiltro() {
    const inputElement = document.getElementById(
      'TxtFiltro'
    ) as HTMLInputElement;
    const ThDescripcion = document.getElementById(
      'ThDescripcion'
    ) as HTMLInputElement;
    ThDescripcion.style.color = '';
    inputElement.disabled = true;
    this.FirltroPor = '';
    this.TextoFiltro.patchValue('');
    this.FraccionarValores(
      this.DatosTemporalesBusqueda,
      this.ConstanteFraccion
    );
  }
}

